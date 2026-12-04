import React from 'react';

export const PORTAL_ID = 'ui-kit-portal';

export type State = {
  readonly isOpen: boolean;
  readonly isMounted: boolean;
  readonly destroyTimeout: number;
  readonly onRequestClose: (event: React.MouseEvent<HTMLElement> | KeyboardEvent) => void;
  readonly closeOnEscape: boolean;
  readonly closeOnOverlayClick: boolean;
};

export type Context = {
  readonly state: State;
  readonly dispatch: React.Dispatch<Action>;
};

export type ActionSetState = {
  readonly type: 'setState';
  readonly payload: Partial<State>;
};

export type Action = ActionSetState;

export const defaultState: State = {
  isOpen: false,
  isMounted: false,
  destroyTimeout: 240,
  closeOnEscape: true,
  closeOnOverlayClick: true,
  onRequestClose: () => undefined,
};

const reducer: React.Reducer<State, Action> = (state, action) => {
  switch (action.type) {
    case 'setState':
      return {
        ...state,
        ...action.payload,
      };

    default:
      return state;
  }
};

export const actionSetState = (payload: ActionSetState['payload']): ActionSetState => ({
  type: 'setState',
  payload,
});

const context = React.createContext<Context>({ state: defaultState, dispatch: () => undefined });

export interface ContextProviderProps {
  readonly children: React.ReactNode | readonly React.ReactNode[];
  readonly initialState: Omit<State, 'isMounted'>;
}

export const ContextProvider: React.FC<ContextProviderProps> = props => {
  const { children, initialState } = props;
  const [state, dispatch] = React.useReducer(reducer, {
    ...defaultState,
    ...initialState,
  });

  // Keep the props up to date (isOpen is managed by ModalWrapper itself),
  // otherwise a stale onRequestClose callback would be called
  const { onRequestClose, closeOnEscape, closeOnOverlayClick, destroyTimeout } = initialState;
  React.useEffect(() => {
    dispatch(
      actionSetState({ onRequestClose, closeOnEscape, closeOnOverlayClick, destroyTimeout }),
    );
  }, [onRequestClose, closeOnEscape, closeOnOverlayClick, destroyTimeout]);

  return <context.Provider value={{ state, dispatch }}>{children}</context.Provider>;
};

export const useContext = () => {
  const { state, dispatch } = React.useContext(context);

  return {
    state,
    dispatch,
  };
};
