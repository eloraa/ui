export const CollectionPlaceholder = () => {
  return (
    <div className="w-full grid md:grid-cols-4 gap-4">
      <div className="space-y-3">
        <div className="aspect-3/2 bg-muted rounded-[24px]" />
        <div className="flex items-center gap-3">
          <div className="aspect-square bg-muted size-11 rounded-[14px] min-w-11" />
          <div className="h-8 w-full bg-muted rounded-[10px] min-w-0" />
        </div>
      </div>
      <div className="max-md:hidden space-y-3">
        <div className="aspect-3/2 bg-muted rounded-[24px]" />
        <div className="flex items-center gap-3">
          <div className="aspect-square bg-muted size-11 rounded-[14px] min-w-11" />
          <div className="h-8 w-full bg-muted rounded-[10px] min-w-0" />
        </div>
      </div>
      <div className="max-md:hidden space-y-3">
        <div className="aspect-3/2 bg-muted rounded-[24px]" />
        <div className="flex items-center gap-3">
          <div className="aspect-square bg-muted size-11 rounded-[14px] min-w-11" />
          <div className="h-8 w-full bg-muted rounded-[10px] min-w-0" />
        </div>
      </div>
      <div className="max-md:hidden space-y-3">
        <div className="aspect-3/2 bg-muted rounded-[24px]" />
        <div className="flex items-center gap-3">
          <div className="aspect-square bg-muted size-11 rounded-[14px] min-w-11" />
          <div className="h-8 w-full bg-muted rounded-[10px] min-w-0" />
        </div>
      </div>
    </div>
  );
};
