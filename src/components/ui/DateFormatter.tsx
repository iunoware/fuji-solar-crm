interface DateFormatterProps {
  date: string | Date;
}

export default function DateFormatter({ date }: DateFormatterProps) {
  return (
    <span>
      {new Date(date).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })}
    </span>
  );
}
