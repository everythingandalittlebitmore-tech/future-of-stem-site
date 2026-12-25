export interface SetupSettings { school: string; otherSchool: string; term: string; year: number; timezone: string; scope: string }
export function mountSemesterSetup(root: HTMLElement, search?: string): () => void;
export function settings(raw?: Partial<Record<keyof SetupSettings, unknown>>): SetupSettings;
export function initialSettings(search?: string, stored?: string | object | null): SetupSettings;
