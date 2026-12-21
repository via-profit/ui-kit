import React from 'react';
import styled from '../ThemeProvider/styled';

interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  readonly src: string;
  readonly thumb?: string | null;
}

const Img = styled.img`
  object-fit: cover;
  object-position: center center;
  filter: ${({ theme }) => (theme.isDark ? 'brightness(0.86)' : 'none')};
`;

const Image: React.ForwardRefRenderFunction<HTMLImageElement, ImageProps> = (props, ref) => {
  const { src, thumb, ...otherProps } = props;
  const thumbSrc = typeof thumb === 'string' ? thumb : null;
  const [loaded, setLoaded] = React.useState<{
    readonly src: string;
    readonly thumb: string;
  } | null>(null);

  React.useEffect(() => {
    if (thumbSrc === null) return undefined;

    let cancelled = false;
    const imageElement = new window.Image();
    imageElement.onload = () => {
      if (!cancelled) setLoaded({ src, thumb: thumbSrc });
    };
    imageElement.src = src;

    return () => {
      cancelled = true;
    };
  }, [src, thumbSrc]);

  // Without a thumbnail the full image follows `src` immediately. The thumbnail stays on screen
  // only until the current full image is loaded: a new file replaces the old one at once.
  const currentSrc =
    thumbSrc !== null && (loaded?.src !== src || loaded.thumb !== thumbSrc) ? thumbSrc : src;

  return <Img src={currentSrc} {...otherProps} ref={ref} />;
};

export default React.forwardRef(Image);
