/** The one place to change "today". */
export const TODAY = '2027-01-11';

/** Today's date above with the real time of day, for the history. */
export const now = () => `${TODAY} ${new Date().toTimeString().slice(0, 5)}`;