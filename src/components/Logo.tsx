"use client";

import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";

export default function Logo({
                               className = "w-full h-auto",
                               delay = 0,
                               onIconClick,
                             }: {
  className?: string;
  delay?: number;
  onIconClick?: (e: React.MouseEvent) => void;
}) {
  const [isPressed, setIsPressed] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const iconPath1Ref = useRef<SVGPathElement>(null);
  const iconPath2Ref = useRef<SVGPathElement>(null);
  const iconGroupRef = useRef<SVGGElement>(null);
  const textGroupRef = useRef<SVGGElement>(null);
  const letterPathsRef = useRef<(SVGPathElement | null)[]>([]);

  const handlePressStart = () => {
    setIsPressed(true);
  };

  const handlePressEnd = () => {
    setTimeout(() => {
      setIsPressed(false);
    }, 150);
  };

  useEffect(() => {
    if (!svgRef.current) return;

    const ctx = gsap.context(() => {
      const getPathLength = (path: SVGPathElement | null): number => {
        if (!path) return 1000;
        try {
          return path.getTotalLength();
        } catch {
          return 1000;
        }
      };

      const animatePath = (
          path: SVGPathElement | null,
          pathDelay: number,
          pathDuration: number,
          fillDelay: number
      ) => {
        if (!path) return;

        const length = getPathLength(path);
        gsap.set(path, {
          strokeDasharray: length,
          strokeDashoffset: length,
          opacity: 0,
          fillOpacity: 0,
        });

        gsap.to(path, {
          strokeDashoffset: 0,
          opacity: 1,
          duration: pathDuration,
          delay: pathDelay,
          ease: "power2.inOut",
        });

        gsap.to(path, {
          fillOpacity: 1,
          duration: 0.5,
          delay: fillDelay,
        });
      };

      if (iconPath1Ref.current) {
        animatePath(iconPath1Ref.current, delay, 1.5, 1 + delay);
      }

      if (iconPath2Ref.current) {
        animatePath(iconPath2Ref.current, delay, 1.5, 1 + delay);
      }

      if (textGroupRef.current) {
        gsap.set(textGroupRef.current, { opacity: 0 });
        gsap.to(textGroupRef.current, {
          opacity: 1,
          duration: 0.3,
          delay: 0.6 + delay,
        });

        letterPathsRef.current.forEach((path, i) => {
          if (!path) return;
          const letterDelay = 0.6 + delay + i * 0.1 + 0.2;
          const length = getPathLength(path);
          gsap.set(path, {
            strokeDasharray: length,
            strokeDashoffset: length,
            opacity: 0,
            fillOpacity: 0,
            stroke: "currentColor",
            strokeOpacity: 1,
          });

          gsap.to(path, {
            strokeDashoffset: 0,
            opacity: 1,
            duration: 1,
            delay: letterDelay,
            ease: "power2.inOut",
          });

          gsap.to(path, {
            fillOpacity: 1,
            strokeOpacity: 0,
            duration: 0.4,
            delay: letterDelay + 0.8,
          });
        });
      }
    }, svgRef);

    return () => ctx.revert();
  }, [delay]);

  useEffect(() => {
    if (!iconGroupRef.current) return;

    if (isPressed) {
      gsap.to(iconGroupRef.current, {
        y: 30,
        duration: 0.2,
        ease: "power2.inOut",
      });
    } else {
      gsap.to(iconGroupRef.current, {
        y: 0,
        duration: 0.2,
        ease: "power2.inOut",
      });
    }
  }, [isPressed]);

  return (
      <svg
          ref={svgRef}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 936.75 195"
          className={className}
          onMouseDown={handlePressStart}
          onMouseUp={handlePressEnd}
          onMouseLeave={() => setIsPressed(false)}
          onClick={onIconClick}
          aria-label="Webtera Logo"
          role="img"
      >
        {/* ── ICON ── Webtera blue wave mark, split into two animated paths ── */}
        <g className="cursor-pointer" style={{ pointerEvents: "all" }}>

          {/* Upper arc — iconPath1Ref */}
          <path
              ref={iconPath1Ref}
              d="M73.753906,59.433594
             C86.773438,36.796875 111.199219,21.550781 139.183594,21.550781
             C171.695312,21.550781 199.402344,42.125 209.996094,70.960938
             C213.230469,65.957031 216.453125,61.464844 219.882812,58.089844
             L222.011719,55.996094
             C206.90625,25.527344 175.496094,4.578125 139.183594,4.578125
             C107.210938,4.578125 79.035156,20.820312 62.445312,45.5
             L63.8125,46.875
             C67.210938,50.296875 70.488281,54.613281 73.753906,59.433594Z"
              fill="#38b6ff"
              stroke="#38b6ff"
              strokeWidth="2"
          />

          {/* Lower wave body — iconPath2Ref, inside iconGroupRef for press-bounce animation */}
          <g ref={iconGroupRef}>
            <path
                ref={iconPath2Ref}
                d="M231.488281,101.003906
               C231.515625,100.347656 231.539062,99.691406 231.554688,99.03125
               C231.570312,98.347656 231.582031,97.660156 231.582031,96.972656
               C231.582031,85.246094 229.386719,74.027344 225.402344,63.699219
               C213.4375,75.472656 201.027344,108.398438 187.945312,108.398438
               C174.523438,108.398438 163.40625,70.4375 149.984375,70.4375
               C135.226562,70.4375 122.996094,112.179688 108.238281,112.175781
               C90.773438,112.175781 74.203125,68.511719 58.226562,52.421875
               C51.925781,63.847656 47.976562,76.746094 47.019531,90.46875
               C62.082031,118.410156 90.75,148.882812 108.238281,147.332031
               C131.742188,145.25 138.132812,101.09375 154.484375,101.09375
               C166.3125,101.09375 176.621094,131.136719 187.945312,134.558594
               C193.949219,136.371094 200.613281,134.242188 207.136719,129.722656
               C194.949219,154.972656 169.101562,172.394531 139.183594,172.394531
               C114.734375,172.394531 93.003906,160.757812 79.222656,142.71875
               C67.289062,133.066406 55.816406,119.207031 47.242188,106.132812
               C51.839844,152.863281 91.246094,189.367188 139.183594,189.367188
               C188.859375,189.367188 229.375,150.164062 231.488281,101.007812Z"
                fill="#38b6ff"
                stroke="#38b6ff"
                strokeWidth="2"
            />
          </g>
        </g>

        {/* ── TEXT GROUP ── WEB era letters + vertical divider + T icon ── */}
        <g ref={textGroupRef} fill="#ffffff">

          {/* [0] Vertical divider line between icon and text */}
          <path
              ref={(el) => { letterPathsRef.current[0] = el; }}
              d="M506.18,25 L506.18,170"
              fill="none"
              stroke="#ffffff"
              strokeWidth="5"
              strokeLinecap="butt"
          />

          {/* [1] W */}
          <g transform="translate(255.995, 141.676)">
            <path
                ref={(el) => { letterPathsRef.current[1] = el; }}
                strokeWidth="2"
                d="M75.21875,-17.703125
               L75.21875,-88.484375 L92.90625,-88.484375 L92.90625,-17.703125
               C92.90625,-14.453125 92.113281,-11.476562 90.53125,-8.78125
               C88.945312,-6.09375 86.804688,-3.957031 84.109375,-2.375
               C81.421875,-0.789062 78.457031,0 75.21875,0
               L22.125,0
               C18.875,0 15.90625,-0.789062 13.21875,-2.375
               C10.53125,-3.957031 8.390625,-6.09375 6.796875,-8.78125
               C5.210938,-11.476562 4.421875,-14.453125 4.421875,-17.703125
               L4.421875,-88.484375 L22.125,-88.484375 L22.125,-17.703125
               L39.8125,-17.703125 L39.8125,-88.484375
               L57.515625,-88.484375 L57.515625,-17.703125Z"
            />
          </g>

          {/* [2] E */}
          <g transform="translate(353.308, 141.676)">
            <path
                ref={(el) => { letterPathsRef.current[2] = el; }}
                strokeWidth="2"
                d="M92.90625,-88.484375 L92.90625,-70.796875
               L22.125,-70.796875 L22.125,-53.09375
               L92.90625,-53.09375 L92.90625,-35.390625
               L22.125,-35.390625 L22.125,-17.703125
               L92.90625,-17.703125 L92.90625,0
               L22.125,0
               C18.875,0 15.90625,-0.789062 13.21875,-2.375
               C10.53125,-3.957031 8.390625,-6.09375 6.796875,-8.78125
               C5.210938,-11.476562 4.421875,-14.453125 4.421875,-17.703125
               L4.421875,-70.796875
               C4.421875,-74.035156 5.210938,-77 6.796875,-79.6875
               C8.390625,-82.382812 10.53125,-84.523438 13.21875,-86.109375
               C15.90625,-87.691406 18.875,-88.484375 22.125,-88.484375Z"
            />
          </g>

          {/* [3] B */}
          <g transform="translate(450.621, 141.676)">
            <path
                ref={(el) => { letterPathsRef.current[3] = el; }}
                strokeWidth="2"
                d="M92.90625,-70.796875 L92.90625,-53.09375
               C92.90625,-50.65625 92.039062,-48.570312 90.3125,-46.84375
               C88.582031,-45.113281 86.5,-44.25 84.0625,-44.25
               C86.5,-44.25 88.582031,-43.378906 90.3125,-41.640625
               C92.039062,-39.910156 92.90625,-37.828125 92.90625,-35.390625
               L92.90625,-17.703125
               C92.90625,-14.523438 92.113281,-11.585938 90.53125,-8.890625
               C88.945312,-6.203125 86.828125,-4.046875 84.171875,-2.421875
               C81.515625,-0.804688 78.53125,0 75.21875,0
               L4.421875,0 L4.421875,-88.484375
               L75.21875,-88.484375
               C78.53125,-88.484375 81.515625,-87.671875 84.171875,-86.046875
               C86.828125,-84.429688 88.945312,-82.296875 90.53125,-79.640625
               C92.113281,-76.984375 92.90625,-74.035156 92.90625,-70.796875Z
               M75.21875,-70.796875 L22.125,-70.796875 L22.125,-53.09375 L75.21875,-53.09375Z
               M22.125,-17.703125 L75.21875,-17.703125 L75.21875,-35.390625 L22.125,-35.390625Z"
            />
          </g>

          {/* [4] e */}
          <g transform="translate(596.590, 141.676)">
            <path
                ref={(el) => { letterPathsRef.current[4] = el; }}
                strokeWidth="2"
                d="M92.90625,-88.484375 L92.90625,-70.796875
               L22.125,-70.796875 L22.125,-53.09375
               L92.90625,-53.09375 L92.90625,-35.390625
               L22.125,-35.390625 L22.125,-17.703125
               L92.90625,-17.703125 L92.90625,0
               L22.125,0
               C18.875,0 15.90625,-0.789062 13.21875,-2.375
               C10.53125,-3.957031 8.390625,-6.09375 6.796875,-8.78125
               C5.210938,-11.476562 4.421875,-14.453125 4.421875,-17.703125
               L4.421875,-70.796875
               C4.421875,-74.035156 5.210938,-77 6.796875,-79.6875
               C8.390625,-82.382812 10.53125,-84.523438 13.21875,-86.109375
               C15.90625,-87.691406 18.875,-88.484375 22.125,-88.484375Z"
            />
          </g>

          {/* [5] r */}
          <g transform="translate(693.902, 141.676)">
            <path
                ref={(el) => { letterPathsRef.current[5] = el; }}
                strokeWidth="2"
                d="M92.90625,-70.796875 L92.90625,-53.09375
               C92.90625,-49.84375 92.113281,-46.875 90.53125,-44.1875
               C88.945312,-41.5 86.804688,-39.359375 84.109375,-37.765625
               C81.421875,-36.179688 78.457031,-35.390625 75.21875,-35.390625
               L57.515625,-35.390625 L75.21875,-17.703125
               L92.90625,-17.703125 L92.90625,0
               L71.671875,0
               C69.171875,0 67.035156,-0.882812 65.265625,-2.65625
               L32.515625,-35.390625 L22.125,-35.390625 L22.125,0
               L4.421875,0 L4.421875,-88.484375
               L75.21875,-88.484375
               C78.457031,-88.484375 81.421875,-87.691406 84.109375,-86.109375
               C86.804688,-84.523438 88.945312,-82.382812 90.53125,-79.6875
               C92.113281,-77 92.90625,-74.035156 92.90625,-70.796875Z
               M75.21875,-70.796875 L22.125,-70.796875 L22.125,-53.09375 L75.21875,-53.09375Z"
            />
          </g>

          {/* [6] a */}
          <g transform="translate(791.215, 141.676)">
            <path
                ref={(el) => { letterPathsRef.current[6] = el; }}
                strokeWidth="2"
                d="M22.125,-88.484375 L75.21875,-88.484375
               C78.457031,-88.484375 81.421875,-87.691406 84.109375,-86.109375
               C86.804688,-84.523438 88.945312,-82.382812 90.53125,-79.6875
               C92.113281,-77 92.90625,-74.035156 92.90625,-70.796875
               L92.90625,0 L75.21875,0 L75.21875,-35.390625
               L22.125,-35.390625 L22.125,0 L4.421875,0
               L4.421875,-70.796875
               C4.421875,-74.035156 5.210938,-77 6.796875,-79.6875
               C8.390625,-82.382812 10.53125,-84.523438 13.21875,-86.109375
               C15.90625,-87.691406 18.875,-88.484375 22.125,-88.484375Z
               M22.125,-70.796875 L22.125,-53.09375 L75.21875,-53.09375 L75.21875,-70.796875Z"
            />
          </g>

          {/* [7] T icon — the cross/plus mark on the right side of the logo */}
          <path
              ref={(el) => { letterPathsRef.current[7] = el; }}
              strokeWidth="2"
              d="M579.679688,25.1875
             L579.679688,56.367188
             C579.679688,56.863281 580.078125,57.261719 580.574219,57.261719
             L609.957031,57.261719
             L609.957031,70.945312
             L580.574219,70.945312
             C580.078125,70.945312 579.679688,71.347656 579.679688,71.84375
             L579.679688,146.980469
             L566,146.980469
             L566,71.84375
             C566,71.347656 565.59375,70.945312 565.097656,70.945312
             L535.714844,70.945312
             L535.714844,57.261719
             L565.097656,57.261719
             C565.59375,57.261719 566,56.863281 566,56.367188
             L566,25.1875Z"
          />
        </g>
      </svg>
  );
}