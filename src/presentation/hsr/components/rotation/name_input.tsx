import { TextInput } from '@src/presentation/components/inputs/text_input'
import { useEffect, useState } from 'react'

/**
 * A name that is saved when the field is left or Enter is pressed. Saving on each key would work the whole rotation out
 * again for every letter.
 */
export const NameInput = ({ value, onCommit }: { value: string; onCommit: (name: string) => void }) => {
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  const commit = () => draft !== value && onCommit(draft)

  return (
    <div className="w-56" onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()}>
      <TextInput value={draft} onChange={setDraft} small />
    </div>
  )
}
