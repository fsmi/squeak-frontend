declare module "fuse.js/worker" {
  import Fuse from "fuse.js";

  export class FuseWorker<T> {
    constructor(
      docs: readonly T[],
      options?: Fuse.IFuseOptions<T>,
      workerOptions?: {
        numWorkers?: number;
        workerUrl?: string | URL;
      },
    );

    search(
      query: string,
      options?: Fuse.FuseSearchOptions,
    ): Promise<Fuse.FuseResult<T>[]>;

    terminate(): void;
  }
}
