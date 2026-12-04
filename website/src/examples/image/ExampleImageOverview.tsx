import React from 'react';

import Image from '@via-profit/ui-kit/Image';
import Stack from '@via-profit/ui-kit/Stack';

/**
 * The inline SVGs: the example must not depend on the network, and the data URI
 * loads synchronously, so the `thumb` swap is visible only for a moment
 */
const gradient = (from: string, to: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320">` +
      `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>` +
      `</linearGradient></defs><rect width="480" height="320" fill="url(#g)"/>` +
      `<circle cx="360" cy="80" r="48" fill="#ffffff" fill-opacity="0.35"/>` +
      `</svg>`,
  )}`;

const full = gradient('#0b6bcb', '#66b13d');
const thumb = gradient('#dbe7f5', '#e8f5e0');

const imageStyle: React.CSSProperties = {
  width: '16em',
  height: '10em',
  borderRadius: '0.5em',
  display: 'block',
};

const ExampleImageOverview: React.FC = () => (
  <Stack direction="row" gap="md" style={{ flexWrap: 'wrap' }}>
    <Image src={full} thumb={thumb} alt="Градиент с заглушкой" style={imageStyle} />
    <Image src={full} alt="Градиент без заглушки" style={imageStyle} />
  </Stack>
);

export default ExampleImageOverview;
