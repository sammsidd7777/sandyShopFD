/* eslint-disable react/prop-types */
import { useRef } from "react";
import { useLocale } from "../../context/LocaleContext";

const MagneticButton = ({
  as: Component = "button",
  strength = 0.24,
  className = "",
  children,
  onClick,
  ...props
}) => {
  const ref = useRef(null);
  const { playClick } = useLocale();

  const onMouseMove = (e) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const onMouseLeave = () => {
    if (ref.current) {
      ref.current.style.transform = "translate3d(0px, 0px, 0)";
    }
  };

  const handleClick = (e) => {
    playClick();
    onClick?.(e);
  };

  return (
    <Component
      ref={ref}
      className={`lux-magnetic ${className}`.trim()}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onClick={handleClick}
      {...props}
    >
      {children}
    </Component>
  );
};

export default MagneticButton;
