export type MiniMarketSharePayload = {
  title: string;
  text: string;
  url?: string;
};

const SHARE_TITLE = "Mini Market score";

export function buildSharePayload(
  shareText: string,
  url?: string
): MiniMarketSharePayload {
  return {
    title: SHARE_TITLE,
    text: shareText,
    ...(url ? { url } : {})
  };
}
