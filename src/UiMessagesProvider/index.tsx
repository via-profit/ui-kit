import React from 'react';

export const defaultMessages = {
  close: 'Close',
  clear: 'Clear',
  notSet: 'Not set',
  chooseDate: 'Choose date',
  chooseRange: 'Choose date range',
  previous: 'Previous',
  next: 'Next',
  today: 'Today',
  reset: 'Reset',
  chooseFile: 'Choose a file',
  replaceFile: 'Replace',
  removeFile: 'Remove the file',
  notifications: 'Notifications',
  confirm: 'Confirm',
  dismiss: 'Dismiss',
  ok: 'OK',
  loading: 'Loading',
  hint: 'Hint',
  delete: 'Delete',
  pagination: 'Pagination',
  scrollTabsBack: 'Scroll tabs backward',
  scrollTabsForward: 'Scroll tabs forward',
  quantity: 'Quantity',
  increase: 'Increase',
  decrease: 'Decrease',
};
export type UiMessages = Readonly<typeof defaultMessages>;
export interface UiMessagesProviderProps {
  readonly messages: Partial<UiMessages>;
  readonly children?: React.ReactNode;
}
const Context = React.createContext<UiMessages>(defaultMessages);
export function useUiMessages() {
  return React.useContext(Context);
}
/** Nested providers inherit omitted labels. Individual component props take priority. */
export function UiMessagesProvider({ messages, children }: UiMessagesProviderProps) {
  const parent = useUiMessages();
  const value = React.useMemo(() => ({ ...parent, ...messages }), [parent, messages]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export default UiMessagesProvider;
