// Tags as removable chips: type a tag and press Enter or a comma; Backspace removes the last one.
import { useId, useState, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import { addTags, MAX_TAGS } from '../../lib/resourceForm';
import { FieldFrame } from './AdminUi';
import { FIELD_CLASSES, borderFor, describedBy } from './adminStyles';

interface Props {
  label: string;
  tags: string[];
  onChange: (tags: string[]) => void;
  error?: string;
}

export default function TagInput({ label, tags, onChange, error }: Props) {
  const id = useId();
  const [text, setText] = useState('');
  const hint = `Press Enter or a comma after each tag. Up to ${MAX_TAGS}.`;

  function commit(value = text) {
    if (value.trim()) onChange(addTags(tags, value));
    setText('');
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commit();
    } else if (e.key === 'Backspace' && !text && tags.length) {
      onChange(tags.slice(0, -1));
    }
  }

  return (
    <FieldFrame id={id} label={label} error={error} hint={hint}>
      {tags.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
          {tags.map((tag) => (
            <li
              key={tag}
              className="inline-flex items-center gap-1 rounded-full border border-[#E2D6CC] bg-[#F5EFEA] py-0.5 ps-3 pe-1 text-xs font-semibold text-[#4B4540] dark:border-[#38332F] dark:bg-[#262320] dark:text-[#D6CFC8]"
            >
              {tag}
              <button
                type="button"
                onClick={() => onChange(tags.filter((t) => t !== tag))}
                aria-label={`Remove tag ${tag}`}
                className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full hover:bg-[#ECE3DB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:hover:bg-[#322E2A] dark:focus-visible:ring-[#F5EFEA]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        id={id}
        value={text}
        onChange={(e) => {
          const value = e.target.value;
          if (value.includes(',')) commit(value);
          else setText(value);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => commit()}
        disabled={tags.length >= MAX_TAGS}
        placeholder={tags.length >= MAX_TAGS ? 'Tag limit reached' : 'e.g. limits, derivatives'}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={`${FIELD_CLASSES} ${borderFor(error)}`}
      />
    </FieldFrame>
  );
}
