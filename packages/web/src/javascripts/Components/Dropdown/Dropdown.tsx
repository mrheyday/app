// import '@reach/listbox/styles.css'
import Icon from '@/Components/Icon/Icon'
import { DropdownItem } from './DropdownItem'
import { classNames } from '@standardnotes/snjs'
import * as Select from '@radix-ui/react-select'

type DropdownProps = {
  id: string
  label: string
  items: DropdownItem[]
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  classNameOverride?: {
    wrapper?: string
    button?: string
    popover?: string
  }
  fullWidth?: boolean
  portal?: boolean
}

const Dropdown = ({ label, value, onChange, items, disabled, classNameOverride = {}, fullWidth }: DropdownProps) => {
  const selected = items.find((item) => item.value === value)

  if (!selected) {
    return null
  }

  return (
    <Select.Root value={value} onValueChange={onChange} disabled={disabled}>
      <Select.Trigger
        className={classNames(
          'flex w-full min-w-[13.75rem] items-center justify-between rounded border border-border bg-default py-1.5 px-3.5 text-sm text-text',
          !fullWidth && 'md:w-fit',
          'disabled:opacity-50',
          classNameOverride.button,
        )}
        aria-label={label}
      >
        <Select.Value aria-label={selected.label}>
          <div className="flex items-center">
            {selected.icon ? (
              <div className="mr-2 flex">
                <Icon type={selected.icon} className={selected.iconClassName} size="small" />
              </div>
            ) : null}
            <div className="text-base lg:text-sm">{selected.label}</div>
          </div>
        </Select.Value>
        <Select.Icon>
          <Icon type="menu-arrow-down" className="text-passive-1" size="small" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Content
        position="popper"
        className={classNames(
          'w-[var(--radix-select-trigger-width)] rounded border border-border bg-default',
          classNameOverride.popover,
        )}
      >
        <Select.Viewport>
          {items.map((item) => (
            <Select.Item
              className={classNames(
                'cursor-pointer bg-transparent py-1.5 px-3.5 text-sm text-text',
                '[&[data-highlighted]]:bg-contrast',
                '[&[data-state="checked"]]:bg-info-backdrop [&[data-state="checked"]]:font-semibold [&[data-state="checked"]]:text-info',
              )}
              key={item.value}
              value={item.value}
              disabled={item.disabled}
            >
              <Select.ItemText>
                <div className="flex items-center">
                  {item.icon ? (
                    <div className="mr-3 flex">
                      <Icon type={item.icon} className={item.iconClassName ?? ''} size="small" />
                    </div>
                  ) : null}
                  <div className="text-base lg:text-sm">{item.label}</div>
                </div>
              </Select.ItemText>
            </Select.Item>
          ))}
        </Select.Viewport>
      </Select.Content>
    </Select.Root>
  )
}

export default Dropdown
