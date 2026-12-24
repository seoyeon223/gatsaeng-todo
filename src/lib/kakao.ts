declare global {
  interface Window {
    Kakao?: {
      init: (key: string) => void;
      isInitialized: () => boolean;
      Share: {
        sendDefault: (options: {
          objectType: 'text';
          text: string;
          link: { mobileWebUrl: string; webUrl: string };
          buttonTitle?: string;
        }) => void;
      };
    };
  }
}

const KAKAO_JS_KEY = import.meta.env.VITE_KAKAO_JS_KEY;

export const isKakaoConfigured = Boolean(KAKAO_JS_KEY);

export function initKakao() {
  if (!isKakaoConfigured || !window.Kakao) return;
  if (!window.Kakao.isInitialized()) {
    window.Kakao.init(KAKAO_JS_KEY);
  }
}

export function shareGoalLink(url: string, title: string, description: string): boolean {
  if (!window.Kakao?.isInitialized()) return false;
  window.Kakao.Share.sendDefault({
    objectType: 'text',
    text: `${title}\n${description}`,
    link: { mobileWebUrl: url, webUrl: url },
    buttonTitle: '보상 정해주기',
  });
  return true;
}
