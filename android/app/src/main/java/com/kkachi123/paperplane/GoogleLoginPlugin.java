package com.kkachi123.paperplane;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.credentials.ClearCredentialStateRequest;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.ClearCredentialException;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;

/** 기기의 구글 계정을 고르는 창을 띄우고, 고른 계정의 열쇠(ID 토큰)를 게임에 넘긴다. */
@CapacitorPlugin(name = "GoogleLogin")
public class GoogleLoginPlugin extends Plugin {

    /** 창을 닫은 것과, 앱이 구글에 등록되지 않아 거절된 것이 같은 예외로 온다. 거절된 것은 말 앞에 번호가 붙는다 */
    private static final String REFUSED = "[";

    /** 고르지 않고 닫았으면 idToken 없이 답한다. */
    @PluginMethod
    public void ask(PluginCall call) {
        String client = call.getString("client", "");
        GetCredentialRequest request = new GetCredentialRequest.Builder().addCredentialOption(new GetSignInWithGoogleOption.Builder(client).build()).build();
        CredentialManager.create(getContext()).getCredentialAsync(getActivity(), request, null, ContextCompat.getMainExecutor(getContext()), new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
            @Override
            public void onResult(GetCredentialResponse response) {
                Credential got = response.getCredential();
                if (!GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(got.getType())) {
                    call.reject("알 수 없는 열쇠: " + got.getType());
                    return;
                }
                call.resolve(new JSObject().put("idToken", GoogleIdTokenCredential.createFrom(got.getData()).getIdToken()));
            }

            @Override
            public void onError(@NonNull GetCredentialException e) {
                String why = String.valueOf(e.getMessage());
                if (e instanceof GetCredentialCancellationException && !why.startsWith(REFUSED)) call.resolve(new JSObject());
                else call.reject(e.getType() + ": " + why);
            }
        });
    }

    /** 다음에 계정을 다시 고르게 한다. */
    @PluginMethod
    public void forget(PluginCall call) {
        CredentialManager.create(getContext()).clearCredentialStateAsync(new ClearCredentialStateRequest(), null, ContextCompat.getMainExecutor(getContext()), new CredentialManagerCallback<Void, ClearCredentialException>() {
            @Override
            public void onResult(Void done) {
                call.resolve();
            }

            @Override
            public void onError(@NonNull ClearCredentialException e) {
                call.reject(e.getMessage());
            }
        });
    }
}
