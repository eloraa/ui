export const SectionHeader = ({
  children,
  icon,
}: Readonly<{
  children: React.ReactNode;
  icon: React.ReactNode;
}>) => {
  return (
    <div className="flex items-center text-sm gap-2">
      <div className="size-8 min-w-8 max-w-8 flex items-center justify-center rounded-[10px] bg-muted-active">{icon}</div>
      {children}
    </div>
  );
};
