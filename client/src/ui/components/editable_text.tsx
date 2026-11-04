import React, { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';

// Text typed into an editable area instead of a form field. iOS puts its
// AutoFill bar (passwords, cards, places) over the keyboard for every form
// field, whatever the page asks; an editable area gets only the keyboard.
// It takes the props of an input or a textarea and answers onChange with
// e.target.value, so callers need not know.

export const isIOS =
  typeof navigator !== 'undefined' &&
  (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
const TEXT_TYPES = [undefined, '', 'text', 'search', 'email', 'url'];
export const editableFor = (type?: string) => isIOS && TEXT_TYPES.includes(type);

type Props = React.InputHTMLAttributes<HTMLInputElement> &
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { multiline?: boolean };

const fake = (el: HTMLDivElement, value: string, name?: string) => {
  const target = { value, name: name || '', focus: () => el.focus(), blur: () => el.blur() };
  return {
    target,
    currentTarget: target,
    preventDefault() {},
    stopPropagation() {},
    persist() {},
  } as any;
};

export const EditableText = forwardRef<any, Props>(function EditableText(
  {
    value,
    defaultValue,
    onChange,
    onKeyDown,
    onBlur,
    onFocus,
    placeholder,
    disabled,
    readOnly,
    autoFocus,
    className,
    style,
    rows,
    multiline,
    name,
    required,
    type,
    autoComplete,
    ...rest
  },
  ref,
) {
  const el = useRef<HTMLDivElement>(null);
  const current = String(value ?? '');
  useImperativeHandle(ref, () => {
    const d = el.current as any;
    if (d) {
      Object.defineProperty(d, 'value', {
        configurable: true,
        get: () => d.innerText.replace(/\n$/, ''),
        set: (v: string) => {
          d.innerText = v;
        },
      });
      d.select = () => {
        const r = document.createRange();
        r.selectNodeContents(d);
        const s = window.getSelection();
        s?.removeAllRanges();
        s?.addRange(r);
      };
    }
    return d;
  }, []);
  useLayoutEffect(() => {
    const d = el.current;
    if (d && d.innerText.replace(/\n$/, '') !== current) d.innerText = current;
  }, [current]);
  useLayoutEffect(() => {
    if (el.current && defaultValue != null && value == null)
      el.current.innerText = String(defaultValue);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (autoFocus) el.current?.focus();
  }, [autoFocus]);
  const lines = multiline ? Math.max(2, Number(rows) || 3) : 1;
  return (
    <div
      {...(rest as any)}
      ref={el}
      role="textbox"
      aria-multiline={multiline || undefined}
      aria-placeholder={placeholder}
      data-placeholder={placeholder || ''}
      contentEditable={disabled || readOnly ? false : ('plaintext-only' as any)}
      suppressContentEditableWarning
      spellCheck
      className={className}
      style={{
        WebkitUserModify: disabled || readOnly ? undefined : 'read-write-plaintext-only',
        whiteSpace: multiline ? 'pre-wrap' : 'nowrap',
        overflowX: multiline ? undefined : 'auto',
        overflowWrap: 'anywhere',
        cursor: 'text',
        WebkitUserSelect: 'text',
        userSelect: 'text',
        minHeight: `calc(${lines} * 1.45em + 16px)`,
        lineHeight: '1.45em',
        opacity: disabled ? 0.55 : undefined,
        ...(style || {}),
      }}
      onInput={(e) =>
        onChange?.(fake(e.currentTarget, e.currentTarget.innerText.replace(/\n$/, ''), name))
      }
      onKeyDown={(e) => {
        onKeyDown?.(e as any);
        if (!multiline && e.key === 'Enter' && !e.defaultPrevented) {
          e.preventDefault();
          (e.currentTarget.closest('form') as HTMLFormElement | null)?.requestSubmit();
        }
      }}
      onBlur={onBlur as any}
      onFocus={onFocus as any}
    />
  );
});

if (typeof document !== 'undefined' && !document.getElementById('editable-text-css')) {
  const st = document.createElement('style');
  st.id = 'editable-text-css';
  st.textContent =
    '[role="textbox"][data-placeholder]:empty::before { content: attr(data-placeholder); color: rgba(230,235,255,0.45); pointer-events: none; } [role="textbox"][contenteditable] { outline: none; } [role="textbox"][contenteditable]:not([contenteditable="false"]) { -webkit-user-modify: read-write-plaintext-only !important; user-select: text !important; -webkit-user-select: text !important; }';
  document.head.appendChild(st);
}

/** An input that is an editable area on iOS, a real input elsewhere. */
export const TextInput = forwardRef<any, React.InputHTMLAttributes<HTMLInputElement>>(
  function TextInput(p, ref) {
    return editableFor(p.type) ? (
      <EditableText ref={ref} {...(p as any)} />
    ) : (
      <input ref={ref} {...p} />
    );
  },
);
/** A textarea that is an editable area on iOS, a real textarea elsewhere. */
export const TextArea = forwardRef<any, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function TextArea(p, ref) {
    return isIOS ? (
      <EditableText ref={ref} multiline {...(p as any)} />
    ) : (
      <textarea ref={ref} {...p} />
    );
  },
);
