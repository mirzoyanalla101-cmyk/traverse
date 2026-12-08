import { useEffect, useRef } from 'react';
import { reveal } from '../motion/reveal.js';
// The one reveal pattern: a short fade-and-rise, once.
export default function Reveal({ as: Tag = 'div', children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => reveal(ref.current), []);
  return <Tag ref={ref} {...rest}>{children}</Tag>;
}
