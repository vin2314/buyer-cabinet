import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const base = {
  width: 16,
  height: 16,
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export const DownloadIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M8 2.5v8M4.75 7.25 8 10.5l3.25-3.25M3 13.5h10" />
  </svg>
)

export const ExternalIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M9.5 2.5h4v4M13.5 2.5 7.75 8.25M12 9.5V12.5a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3" />
  </svg>
)

export const CheckIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
  </svg>
)

export const ClockIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <circle cx="8" cy="8" r="5.75" />
    <path d="M8 5v3.25l2 1.25" />
  </svg>
)

export const InfoIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <circle cx="8" cy="8" r="5.75" />
    <path d="M8 7.25V11M8 5h.01" />
  </svg>
)

export const FileIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M9.5 1.75H4.25a1 1 0 0 0-1 1v10.5a1 1 0 0 0 1 1h7.5a1 1 0 0 0 1-1V4.75z" />
    <path d="M9.5 1.75v3h3M5.75 8.5h4.5M5.75 11h3" />
  </svg>
)

export const ReplyIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M4 2.75V8a1.25 1.25 0 0 0 1.25 1.25H12.5M9.75 6.5l2.75 2.75L9.75 12" />
  </svg>
)

export const TruckIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M1.75 4h7.5v6.75h-7.5zM9.25 6.5h2.6l2.4 2.4v1.85h-5" />
    <circle cx="4.5" cy="12" r="1.25" />
    <circle cx="11.5" cy="12" r="1.25" />
  </svg>
)
