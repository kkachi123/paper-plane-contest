/** 게임을 담은 그릇(브라우저, 안드로이드 앱)과의 약속. 게임은 어디에 담겼는지 모른다. */
export interface IHost {
  /** 기기의 뒤로 가기를 누를 때마다 press를 부른다. false를 돌려받으면 게임을 끈다 */
  onBack(press: () => boolean): void;
  /** 첫 화면을 보여 줄 준비가 끝났다 */
  ready(): void;
  /** 게임을 처음부터 다시 연다 */
  restart(): void;
}

/** 브라우저. 뒤로 가기와 여는 화면은 브라우저가 알아서 한다. */
export class BrowserHost implements IHost {
  onBack(): void {}
  ready(): void {}
  restart(): void {
    location.reload();
  }
}
