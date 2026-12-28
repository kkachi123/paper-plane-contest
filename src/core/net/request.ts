export interface Reply {
  status: number;
  /** 서버가 준 JSON. 모양은 부르는 쪽이 안다 */
  body: unknown;
}

/** 답이 없거나 너무 늦었다. 서버가 거절한 것은 여기 들지 않고 Reply의 status로 온다. */
export class Unreachable extends Error {}

/** JSON을 주고받는다. body를 주면 보내고, 없으면 받기만 한다. */
export const request = async (url: string, waitSec: number, { body, token }: { body?: unknown; token?: string } = {}): Promise<Reply> => {
  // AbortSignal.timeout은 오래된 웹뷰에 없다
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), waitSec * 1000);
  try {
    const res = await fetch(url, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: stop.signal,
    });
    return { status: res.status, body: await res.json() };
  } catch (e) {
    throw new Unreachable(String(e));
  } finally {
    clearTimeout(timer);
  }
};
