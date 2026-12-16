import React from 'react';
import { render, screen } from '@testing-library/react';
import { it, expect } from 'vitest';
import UiMessagesProvider from './index';
import Dialog from '../Modal/Dialog';
import DatePicker from '../DatePicker';
import Spinner from '../LoadingIndicator/Spinner';

it('inherits messages through portals and gives explicit labels priority', () => {
  render(
    <UiMessagesProvider messages={{ close: 'Fermer', chooseDate: 'Date' }}>
      <UiMessagesProvider messages={{ loading: 'Chargement' }}>
        <Dialog isOpen title="Edit" onRequestClose={() => {}}>
          <DatePicker template="dd.mm.yyyy" calendarButtonTooltip="Custom" />
          <Spinner />
        </Dialog>
      </UiMessagesProvider>
    </UiMessagesProvider>,
  );
  expect(screen.getByRole('button', { name: 'Fermer' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Custom' })).toBeTruthy();
  expect(screen.getByRole('status', { name: 'Chargement' })).toBeTruthy();
});
