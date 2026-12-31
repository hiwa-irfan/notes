/* What the pieces of data look like. Only for checking: nothing here reaches the app. */

/** A photo or a recording that belongs to a note. The file itself is stored apart, under its name. */
interface Media8 {
  n: string;
  /** Its id in Google Drive, once it's there */
  id?: string;
  /** 1 if it lies loose in the folder instead of in Media */
  s?: number;
}
/** A photo or recording that was just made and has no name yet */
type Fresh8 = Media8 | Blob;

interface Note8 {
  id: string;
  /** Title, text and tags */
  t: string;
  b: string;
  g: string[];
  /** When it was last changed, and when it was made */
  at: number;
  made: number;
  pin?: number;
  img?: Fresh8 | null;
  audio?: Fresh8 | null;
  /** The second photo onwards */
  im?: Media8[] | null;
  /** Length and wave of a recording */
  sec?: number;
  pk?: number[];
  /** Lines from other apps at the top of the file */
  fm?: string;
  /** Locked, and its encrypted text */
  lk?: number;
  en?: string;

  /* What is known about its file in Google Drive */
  f?: string | null;
  /** The id it will get, while it isn't sure that it arrived */
  nf?: string | null;
  ns?: string[] | null;
  fn?: string | null;
  ft?: string | null;
  md5?: string | null;
  rv?: string;
  /** What was last sent. Different from now means it has to be sent. */
  sx?: string;
  x?: number;
  od?: string | null;
  sf?: string | null;
  ck?: string | null;
  back?: number;
  of?: string[];

  /* In Trash */
  bin?: number;
  bs?: number;
  mv?: number;
  kill?: number;

  /** Addresses of its photo and recording while the app is open */
  url?: string | null;
  aurl?: string | null;
  /** Worked out here and never stored */
  [k: `_${string}`]: any;
}

/** A file as Google Drive describes it */
interface File8 {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
  createdTime: string;
  md5Checksum?: string;
  parents?: string[];
  size?: string;
  trashed?: boolean;
  properties?: Record<string, string>;
}

/** A Markdown file, read */
interface Read8 {
  t: string;
  b: string;
  g: string[];
  fm: string;
  named?: string;
  made?: number;
  at?: number;
  pin?: boolean;
  photo?: string;
  photos?: string[];
  voice?: string;
  sec?: number;
  pk?: number[];
  lk?: number;
  en?: string;
}

/** The state of the sync */
interface Sync8 {
  /** Only looked at while a folder is chosen */
  folder: any;
  auth: any;
  at: string;
  exp: number;
  run: boolean;
  again: boolean;
  err: string;
  msg?: string;
  last: number;
  bad: number;
  first: boolean;
  stop?: boolean;
  many?: boolean;
  met?: number;
  two?: number;
  total?: number;
  got?: number;
  t0?: number;
  /** Every photo and recording in Drive, by name */
  mid: Map<string, File8>;
  media?: string;
  orig?: string;
  trash?: string | null;
  exps?: string;
  ids?: string[];
  up: { n: number; t: number; now: Set<Note8>; bad: Set<Note8> };
}

/** A note that was deleted and still has to be deleted in Drive: since when, and its photos and recordings */
interface Gone8 {
  t: number;
  m: string[];
}
