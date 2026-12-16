import React from 'react';
import Popover from '@via-profit/ui-kit/Popover';
import Button from '@via-profit/ui-kit/Button';

const ExamplePopoverBasic = () => {
  const [anchor, setAnchor] = React.useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = React.useState(false);
  const id = React.useId();

  return (
    <>
      <Button ref={setAnchor} aria-expanded={open} aria-haspopup="dialog"
        aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}>
        Как получить отчёт
      </Button>
      <Popover id={id} role="dialog" label="Отчёт" anchorElement={anchor}
        isOpen={open} onRequestClose={() => setOpen(false)} showArrow anchorPos="bottom">
        <p>Выберите период и нажмите «Сформировать».</p>
        <Button onClick={() => { setOpen(false); anchor?.focus(); }}>Понятно</Button>
      </Popover>
    </>
  );
};

export default ExamplePopoverBasic;
