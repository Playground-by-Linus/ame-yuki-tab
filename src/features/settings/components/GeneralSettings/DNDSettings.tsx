import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Select, { SingleValue } from 'react-select'
import { Button } from 'src/components/Elements'
import { trackDNDEnable } from 'src/lib/analytics'
import { useUserPreferences } from 'src/stores/preferences'
import { diffBetweenTwoDatesInMinutes } from 'src/utils/DateUtils'
import { SettingsField, SettingsFormRow, SettingsHint } from '../ui'

type DndOption = {
  value: number | 'always'
  label: string
}

const DNDDurations: DndOption[] = [
  { value: 15, label: '15 分鐘' },
  { value: 30, label: '30 分鐘' },
  { value: 60, label: '1 小時' },
  { value: 'always', label: '直到我關掉' },
]

const selectStyles = {
  control: (base: any) => ({
    ...base,
    backgroundColor: 'var(--card-background-color)',
    borderColor: 'var(--tag-border-color)',
  }),
  indicatorSeparator: (base: any) => ({
    ...base,
    backgroundColor: 'var(--tag-secondary-color)',
  }),
  dropdownIndicator: (base: any) => ({
    ...base,
    color: 'var(--tag-secondary-color)',
  }),
  menu: (base: any) => ({
    ...base,
    backgroundColor: 'var(--card-background-color)',
  }),
  option: (base: any, state: any) => ({
    ...base,
    backgroundColor: state.isFocused
      ? 'var(--tag-background-color)'
      : 'var(--card-background-color)',
    color: state.isFocused ? 'var(--tag-text-color)' : 'var(--tag-input-background)',
  }),
  singleValue: (base: any) => ({
    ...base,
    color: 'var(--primary-text-color)',
  }),
  multiValue: (base: any) => ({
    ...base,
    backgroundColor: 'var(--tag-background-color)',
    borderColor: 'var(--tag-background-color)',
    borderRadius: 20,
  }),
  multiValueLabel: (base: any) => ({
    ...base,
    color: 'var(--tag-text-color)',
  }),
  multiValueRemove: (base: any) => ({
    ...base,
    borderRadius: 20,
    color: 'var(--tag-secondary-color)',
  }),
}

export const DNDSettings = () => {
  const [selectedDNDDuration, setSelectedDNDDuration] = useState<DndOption['value']>()
  const navigate = useNavigate()
  const { DNDDuration, setDNDDuration } = useUserPreferences()

  const onApplyClicked = () => {
    if (!selectedDNDDuration) {
      return
    }

    if (typeof selectedDNDDuration === 'string') {
      setDNDDuration(selectedDNDDuration)
    } else {
      const value = selectedDNDDuration as number
      const futureDate = new Date()
      futureDate.setMinutes(futureDate.getMinutes() + value)
      setDNDDuration({
        value: selectedDNDDuration,
        countdown: futureDate.getTime(),
      })
    }

    trackDNDEnable(selectedDNDDuration)
    navigate('/')
  }

  const onPeriodSelect = (selectedOption: SingleValue<DndOption>) => {
    if (!selectedOption) {
      return
    }

    setSelectedDNDDuration(selectedOption.value)
  }

  const getDefaultValue = (): DndOption | undefined => {
    if (typeof DNDDuration === 'string') {
      return DNDDurations.find((e) => e.value === DNDDuration)
    } else if (typeof DNDDuration === 'object') {
      const DNDDurationObject = DNDDuration as {
        value: number
        countdown: number
      }
      return DNDDurations.find((e) => e.value === DNDDurationObject.value)
    }
  }

  const timeoutLabel = (): string | undefined => {
    if (typeof DNDDuration === 'object') {
      const DNDDurationObject = DNDDuration as {
        value: number
        countdown: number
      }
      const futureDate = new Date(DNDDurationObject.countdown)
      const now = new Date()
      return `還有 ${diffBetweenTwoDatesInMinutes(futureDate.getTime(), now.getTime())} 分鐘結束`
    }

    return undefined
  }
  return (
    <SettingsField title="勿擾">
      <SettingsHint className="mt-0 mb-3">先把內容收起來，只留窗景和搜尋。</SettingsHint>
      <SettingsFormRow>
        <div className="flex-1">
          <Select
            options={DNDDurations}
            placeholder="選擇時間"
            isMulti={false}
            isClearable={false}
            isSearchable={false}
            defaultValue={getDefaultValue()}
            styles={selectStyles}
            onChange={onPeriodSelect}
          />
        </div>

        <Button size="small" onClick={onApplyClicked}>
          套用
        </Button>
      </SettingsFormRow>
      {timeoutLabel() && (
        <SettingsHint>
          <p>{timeoutLabel()}</p>
        </SettingsHint>
      )}
    </SettingsField>
  )
}
