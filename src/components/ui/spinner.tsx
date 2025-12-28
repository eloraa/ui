import * as React from 'react';

export const BlockSpinner = React.forwardRef<SVGSVGElement, React.SVGProps<SVGSVGElement>>((props, ref) => (
  <svg ref={ref} width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
    <style>
      {`
        .spinner_9y7u {
          animation: spinner_fUkk 2.4s linear infinite;
          animation-delay: -2.4s;
        }
        .spinner_DF2s {
          animation-delay: -1.6s;
        }
        .spinner_q27e {
          animation-delay: -0.8s;
        }
        @keyframes spinner_fUkk {
          8.33% { x: 13px; y: 1px; }
          25%   { x: 13px; y: 1px; }
          33.3% { x: 13px; y: 13px; }
          50%   { x: 13px; y: 13px; }
          58.33% { x: 1px; y: 13px; }
          75%   { x: 1px; y: 13px; }
          83.33% { x: 1px; y: 1px; }
        }
      `}
    </style>
    <rect className="spinner_9y7u" x="1" y="1" rx="1" width="10" height="10" fill="currentColor" />
    <rect className="spinner_9y7u spinner_DF2s" x="1" y="1" rx="1" width="10" height="10" fill="currentColor" />
    <rect className="spinner_9y7u spinner_q27e" x="1" y="1" rx="1" width="10" height="10" fill="currentColor" />
  </svg>
));

BlockSpinner.displayName = 'BlockSpinner';

export const Spinner = React.forwardRef<SVGSVGElement, React.SVGProps<SVGSVGElement>>((props, ref) => (
  <svg ref={ref} {...props} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <g>
      <rect x={11} y={1} width={2} height={5} opacity=".14" fill="currentColor" />
      <rect x={11} y={1} width={2} height={5} transform="rotate(30 12 12)" opacity=".29" fill="currentColor" />
      <rect x={11} y={1} width={2} height={5} transform="rotate(60 12 12)" opacity=".43" fill="currentColor" />
      <rect x={11} y={1} width={2} height={5} transform="rotate(90 12 12)" opacity=".57" fill="currentColor" />
      <rect x={11} y={1} width={2} height={5} transform="rotate(120 12 12)" opacity=".71" fill="currentColor" />
      <rect x={11} y={1} width={2} height={5} transform="rotate(150 12 12)" opacity=".86" fill="currentColor" />
      <rect x={11} y={1} width={2} height={5} transform="rotate(180 12 12)" fill="currentColor" />
      <animateTransform
        fill="currentColor"
        attributeName="transform"
        type="rotate"
        calcMode="discrete"
        dur="0.75s"
        values="0 12 12;30 12 12;60 12 12;90 12 12;120 12 12;150 12 12;180 12 12;210 12 12;240 12 12;270 12 12;300 12 12;330 12 12;360 12 12"
        repeatCount="indefinite"
      />
    </g>
  </svg>
));

Spinner.displayName = 'Spinner';
