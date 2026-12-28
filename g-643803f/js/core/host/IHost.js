/** 브라우저. 뒤로 가기와 여는 화면은 브라우저가 알아서 한다. */
export class BrowserHost {
    onBack() { }
    ready() { }
    restart() {
        location.reload();
    }
}
