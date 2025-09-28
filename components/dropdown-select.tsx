import { LucideIcon } from "lucide-react"
import { Button } from "./ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuShortcut, DropdownMenuTrigger } from "./ui/dropdown-menu"
import { Switch } from "./ui/switch"
import { ReactNode } from "react"
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip"

type DropdownSelectItem = {
  icon: LucideIcon
  title: string
}

type DropdownSelectProps = {
  title: string,
  items: DropdownSelectItem[]
  value: number[]
  emptyIcon: ReactNode
  onSelect: (e: Event, index: number) => void
}

export default function DropdownSelect({
  title,
  items,
  value,
  emptyIcon,
  onSelect
}: DropdownSelectProps) {
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button size={'icon'} className="min-w-9 w-auto px-2" variant={'ghost'}>
              {value.length ? (
                <div className="-space-x-1 flex">{value.map(selectedIndex => items[selectedIndex]).map(s => <div className="flex items-center justify-center size-5 rounded-full bg-gray-200" key={s.title}><s.icon /></div>)}</div>
              ) : emptyIcon}
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>{title}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end">
        {items.map((s, index) => {
          return (
            <DropdownMenuItem onSelect={(e) => onSelect(e, index)} key={index}>
              <div className="flex items-start gap-2">
                <div className="size-4">{<s.icon />}</div>
                <div className="leading-none">
                  {s.title}
                </div>
              </div>
              <DropdownMenuShortcut>
                <Switch checked={value.indexOf(index) > -1} />
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}