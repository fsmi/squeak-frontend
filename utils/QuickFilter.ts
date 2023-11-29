export type QuickFilterData<I> = {
  prefix: string;
  separator: string;
  data: I;
};

export type QFDisplay = {
  desc?: {
    type: "literal" | "translate";
    label: string;
  };
};

export type QFItemResult<O> = (
  | {
      state: "complete" | "fulfilled" | "incomplete";
      data?: O;
    }
) &
  QFDisplay;

export type QFSuggestion<O> = QFItemResult<O> & {
  display: {
    filter: string;
    desc?: QFDisplay["desc"];
  };
};

export type QuickFilterStage<W, O, M> = (
  filter: string,
  world: QuickFilterData<W>,
) => {
  remainder: string;
  process: (previous: O) => (QFItemResult<M> & { key: string })[];
};

export function toQFResult<W, M>(
  key: string,
  desc: QFDisplay["desc"],
  completed: () =>QFItemResult<M>['state'],
  data: () => M,
): QFItemResult<M> & { key: string } {
  const complete = completed();
  if (complete !== 'incomplete') {
    return {
      state: complete,
      data: data(),
      key,
      desc,
    };
  }
  return {
    state: "incomplete",
    key: key,
    desc,
  };
}

export function filterQF(source: string, value: string): boolean {
  return !value || source.toLowerCase().includes(value.toLowerCase());
}

export type QFStageGenerator<W, O, M> = {
  generate: (
    process: (
      filterValue: string,
    ) => (previous: O) => (QFItemResult<M> & { key: string })[],
  ) => {
    remainder: string;
    process: (previous: O) => (QFItemResult<M> & { key: string })[];
  };
};

export function startStage<W, O, M>(
  filter: string,
  world: QuickFilterData<W>,
): QFStageGenerator<W, O, M> {
  const [filterValue, ...remainder] = filter.split(world.separator);
  return {
    generate: (process) => {
      return {
        remainder: remainder.join(world.separator),
        process: process(filterValue),
      };
    },
  };
}

export class QFStageResult<W, M> {
  constructor(private stage: QuickFilterStage<W, void, M>) {}

  produce(): (input: string, world: QuickFilterData<W>) => QFSuggestion<M>[] {
    return (input, world) => {
      const stripped = input.startsWith(world.prefix)
        ? input.substring(world.prefix.length)
        : input;
      const { remainder, process } = this.stage(stripped, world);
      return process().map((o) => {
        const display = {
          filter: world.prefix + o.key + world.separator,
          desc: o.desc,
        };
        if (o.state === "incomplete") {
          return {
            state: o.state,
            display: {
              filter: world.prefix + o.key + world.separator,
              desc: o.desc,
            },
          };
        } else if (o.state === 'complete') {
          return {
            state: o.state,
            data: o.data,
            display: {
              filter: world.prefix + o.key + world.separator,
              desc: o.desc,
            }
          };
        } else {
          return {
            state: o.state,
            data: o.data,
            display: {
              filter: world.prefix + o.key.replace(RegExp(`${world.separator}*$`), ''),
              desc: o.desc,
            }
          }
        }
      });
    };
  }

  add<W2, O>(next: QuickFilterStage<W2, M, O>): QFStageResult<W & W2, O> {
    const qf: QuickFilterStage<W & W2, void, O> = (
      filter: string,
      world: QuickFilterData<W & W2>,
    ) => {
      const { remainder, process } = this.stage(filter, world);
      const result = process();
      if (result.length === 1) {
        const { remainder: filter, process: proc } = next(remainder, world);
        const element = result[0];
        if (element.state !== "incomplete" && element.data !== undefined) {
          return {
            remainder: filter,
            process: () =>
              proc(element.data!!).map((o) => {
                return {
                  ...o,
                  key: element.key + world.separator + o.key,
                };
              }),
          };
        }
      }
      return {
        remainder: "",
        process: () => result.map(({ key, state, desc }) => {
            return {
                key,
                state,
                desc
            }
        })
      };
    };
    return new QFStageResult(qf);
  }
}
