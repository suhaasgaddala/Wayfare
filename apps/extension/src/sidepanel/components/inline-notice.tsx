type InlineNoticeProps = {
  tone: "info" | "warn" | "error";
  message: string;
};

export function InlineNotice({ tone, message }: InlineNoticeProps) {
  return <div className={`notice notice--${tone}`}>{message}</div>;
}
