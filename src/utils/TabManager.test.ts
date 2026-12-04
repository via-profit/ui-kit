import { afterEach, describe, expect, it } from 'vitest';

import TabManager from './TabManager';

// TabManager is a singleton: every test registers its own containers
// and unregisters them afterwards to keep the stack clean
let containers: HTMLElement[] = [];

const createContainer = (html = '') => {
  const container = document.createElement('div');
  container.innerHTML = html;
  document.body.appendChild(container);
  containers.push(container);

  return container;
};

afterEach(() => {
  containers.forEach(container => {
    TabManager.unregisterContainer(container);
    container.remove();
  });
  containers = [];
});

describe('TabManager', () => {
  describe('the containers stack', () => {
    it('starts empty', () => {
      expect(TabManager.getTopOfTheStack().stackElement).toBeUndefined();
      expect(TabManager.isCurrentContainer(document.body)).toBeFalsy();
      expect(TabManager.getElementsList()).toEqual([]);
    });

    it('tracks the top of the stack', () => {
      const first = createContainer();
      const second = createContainer();

      TabManager.registerContainer(first);
      expect(TabManager.isCurrentContainer(first)).toBeTruthy();

      TabManager.registerContainer(second);
      expect(TabManager.isCurrentContainer(second)).toBeTruthy();
      expect(TabManager.isCurrentContainer(first)).toBeFalsy();

      TabManager.unregisterContainer(second);
      expect(TabManager.isCurrentContainer(first)).toBeTruthy();
    });
  });

  describe('getElementsList', () => {
    it('collects the focusable elements, skips the disabled and the negative tabindex', () => {
      const container = createContainer(`
        <input data-testid="input" />
        <button disabled data-testid="disabled-button">No</button>
        <button data-testid="button">Yes</button>
        <a href="#" data-testid="link">Link</a>
        <a data-testid="dead-link">No href</a>
        <select data-testid="select"></select>
        <textarea data-testid="textarea"></textarea>
        <div data-testid="tabindex-0" tabindex="0"></div>
        <div data-testid="tabindex-negative" tabindex="-1"></div>
        <div data-testid="tabindex-2" tabindex="2"></div>
        <span data-testid="plain-span"></span>
      `);

      TabManager.registerContainer(container);

      const ids = TabManager.getElementsList().map(el => el.dataset.testid);

      expect(ids).toEqual([
        // The positive tabindex goes first, the rest keep the DOM order
        'tabindex-2',
        'input',
        'button',
        'link',
        'select',
        'textarea',
        'tabindex-0',
      ]);
    });

    it('excludes the container itself', () => {
      const container = createContainer('<button data-testid="inside">Button</button>');
      container.setAttribute('tabindex', '0');
      TabManager.registerContainer(container);

      const ids = TabManager.getElementsList().map(el => el.dataset.testid);

      expect(ids).toEqual(['inside']);
    });
  });

  describe('the focus movement', () => {
    const threeButtons = `
      <button data-testid="one">1</button>
      <button data-testid="two">2</button>
      <button data-testid="three">3</button>
    `;

    const activeId = () => (document.activeElement as HTMLElement).dataset.testid;

    it('moves the focus forward and wraps around', () => {
      const container = createContainer(threeButtons);
      TabManager.registerContainer(container);

      TabManager.focusNext();
      expect(activeId()).toBe('one');

      TabManager.focusNext();
      expect(activeId()).toBe('two');

      TabManager.focusNext();
      expect(activeId()).toBe('three');

      // Wraps around to the first element
      TabManager.focusNext();
      expect(activeId()).toBe('one');
    });

    it('moves the focus backwards and wraps around', () => {
      const container = createContainer(threeButtons);
      TabManager.registerContainer(container);

      TabManager.focusPrev();
      expect(activeId()).toBe('three');

      TabManager.focusPrev();
      expect(activeId()).toBe('two');
    });

    it('does nothing for an empty container', () => {
      const container = createContainer('');
      TabManager.registerContainer(container);

      expect(() => TabManager.focusNext()).not.toThrow();
      expect(() => TabManager.focusPrev()).not.toThrow();
    });
  });

  describe('unregisterContainer', () => {
    it('returns the focus to the last focused element', async () => {
      const outside = document.createElement('button');
      outside.dataset.testid = 'outside';
      document.body.appendChild(outside);
      outside.focus();

      const container = createContainer('<button>Inside</button>');
      TabManager.registerContainer(container);

      const inside = container.querySelector('button');
      inside?.focus();
      expect(document.activeElement).toBe(inside);

      TabManager.unregisterContainer(container, true);
      expect(document.activeElement).toBe(outside);

      outside.remove();
    });
  });
});
