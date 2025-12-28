import { CopyScreen } from './examples/copy-screen';
import { InspirationBoard } from './examples/inspiration-board';
import { SaveToCollection } from './examples/save-to-collection';

export const Features = () => {
  return (
    <div className="container max-w-[1440px] pb-12">
      <div className="grid md:grid-cols-3 gap-6">
        <div className="text-center">
          <div className="aspect-square bg-muted rounded-2xl">
            <div className="flex items-center justify-center size-full">
              <CopyScreen />
            </div>
          </div>
          <div className="pt-4">
            <h1 className="md:text-lg font-medium">Copy screen</h1>
            <p className="mt-1 max-md:text-sm text-secondary/60">Download designs you like or copy them as images, as well as UI component code.</p>
          </div>
        </div>
        <div className="text-center">
          <div className="aspect-square bg-muted rounded-2xl">
            <div className="flex items-center justify-center size-full">
              <SaveToCollection />
            </div>
          </div>
          <div className="pt-4">
            <h1 className="md:text-lg font-medium">Save to collections</h1>
            <p className="mt-1 max-md:text-sm text-secondary/60">Collect your favorite designs and UI components into one place.</p>
          </div>
        </div>
        <div className="text-center">
          <div className="aspect-square bg-muted rounded-2xl">
            <div className="flex items-center justify-center size-full">
              <InspirationBoard />
            </div>
          </div>
          <div className="pt-4">
            <h1 className="md:text-lg font-medium">Inspiration Board</h1>
            <p className="mt-1 max-md:text-sm text-secondary/60">A shared space to gather website ideas for research and direction.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
