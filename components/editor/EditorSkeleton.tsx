import { Bone, Loading, times } from "@/components/Bones";

const Label = () => <Bone className="mb-2 h-4 w-20" />;

/** Grey outline of the editor, shown until an article can be written. */
export default function EditorSkeleton() {
  return (
    <Loading>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <Bone className="h-10 w-56" />
        <div className="flex gap-2">
          <Bone className="h-10 w-20 rounded-full" />
          <Bone className="h-10 w-24 rounded-full" />
        </div>
      </div>

      <div className="grid gap-x-12 gap-y-10 pb-12 pt-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-6">
          <div>
            <Label />
            <Bone className="h-16 w-full rounded-lg" />
          </div>
          <div>
            <Label />
            <div className="rounded-lg border border-gray-200">
              <div className="flex h-14 items-center gap-3 overflow-hidden border-b border-gray-200 px-3">
                <Bone className="h-6 w-28" />
                {times(8).map((i) => (
                  <Bone key={i} className="h-6 w-6" />
                ))}
              </div>
              <div className="min-h-[26rem] space-y-4 p-5">
                {["w-full", "w-11/12", "w-full", "w-2/3"].map((width, i) => (
                  <Bone key={i} className={`h-5 ${width}`} />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-xl space-y-8 lg:max-w-none">
          <div>
            <Label />
            <Bone className="h-12 w-full rounded-lg" />
          </div>
          <div>
            <Label />
            <Bone className="h-28 w-full rounded-lg" />
          </div>
          <div>
            <Label />
            <Bone className="aspect-[3/2] w-full rounded-lg" />
          </div>
          <div>
            <Label />
            <Bone className="h-12 w-full rounded-lg" />
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-3 border-t border-gray-200 bg-white px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <Bone className="h-12 w-28 rounded-lg" />
        <Bone className="h-12 w-28 rounded-lg" />
      </div>
    </Loading>
  );
}
