
export type Preference = boolean | string | number;
export type PreferenceGroup = { [key: string]: Preference | PreferenceGroup};

const PREFERENCE_MANAGER_KEY = "preferences";

export class PreferenceManager extends StoredObservable<PreferenceGroup> {
  static #instance: PreferenceManager;

  public static getInstance() {
      return PreferenceManager.#instance
  }

  private static default(): PreferenceGroup {
    return {
      cart: {
        billing: {
          strategy: "total"
        }
      }
    }
  }

  private constructor() {
    super(
      PREFERENCE_MANAGER_KEY,
      {},
      () => window?.localStorage,
      (value) => value as PreferenceGroup,
      (v) => v,
    );

    PreferenceManager.#instance = this;
  }

  private extractKey(key: string): string {
    return key.split('.').reverse()[0]
  }

  private resolveGroup(key: string, group: PreferenceGroup): PreferenceGroup {
    const [head, ...remainder] = key.split('.');
    const tail = remainder.join('.');
    if (tail === undefined || tail === '') {
      return group
    } else {
      return this.resolveGroup(tail, group[head] as PreferenceGroup)
    }
  }

  public getPreference(key: string): Preference {
    return this.resolveGroup(key, this.get())[this.extractKey(key)] as Preference
  }

  public setPreference(key: string, preference: Preference) {
    this.resolveGroup(key, this.get())[this.extractKey(key)] = preference
  }
}