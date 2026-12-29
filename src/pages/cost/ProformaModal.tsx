import { useState, type ChangeEvent, type ReactNode } from 'react'
import checkIcon from '../../assets/circle-check-small.svg'
import copyIcon from '../../assets/copy.svg'
import fileIcon from '../../assets/file.svg'
import radioOffIcon from '../../assets/radio-off.svg'
import radioOnIcon from '../../assets/radio-on.svg'
import removeIcon from '../../assets/remove-file.svg'
import uploadIcon from '../../assets/upload.svg'
import { Modal } from '../../components/Modal'
import { PRIVATE_ADDRESS } from './proforma'
import styles from './ProformaModal.module.css'

type Method = 'forward' | 'upload'

const methods: { id: Method; title: string; note: string }[] = [
  {
    id: 'forward',
    title: 'Forward it',
    note: 'Send the email or the PDF to your private address. Aira picks it up within a minute',
  },
  { id: 'upload', title: 'Upload the PDF', note: 'From your phone or your files' },
]

const isPdf = (file: File) => file.type === 'application/pdf' || /\.pdf$/i.test(file.name)

function formatSize(bytes: number) {
  const megabytes = bytes / 1_000_000
  return megabytes >= 0.1 ? `${megabytes.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`
}

async function copyText(text: string) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text)
  // Browsers hide the clipboard on plain http, for example when testing on a phone over Wi-Fi.
  const field = document.createElement('textarea')
  field.value = text
  field.readOnly = true
  field.style.cssText = 'position:fixed;top:0;opacity:0'
  document.body.append(field)
  field.select()
  const copied = document.execCommand('copy')
  field.remove()
  if (!copied) throw new Error('Copy was blocked')
}

/** Opens and closes its content smoothly; while closed it can't be reached. */
function Reveal({ isOpen, children }: { isOpen: boolean; children: ReactNode }) {
  return (
    <div className={styles.reveal} data-open={isOpen || undefined} inert={!isOpen}>
      <div>{children}</div>
    </div>
  )
}

type Props = {
  onClose: () => void
  onContinue: () => void
}

export function ProformaModal({ onClose, onContinue }: Props) {
  const [method, setMethod] = useState<Method>('forward')
  const [file, setFile] = useState<File | null>(null)
  const [isWrongType, setIsWrongType] = useState(false)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const [sharesFigures, setSharesFigures] = useState(false)

  function chooseFile({ target }: ChangeEvent<HTMLInputElement>) {
    const chosen = target.files?.[0]
    // Lets the same file be chosen again after it was removed.
    target.value = ''
    if (!chosen) return
    setIsWrongType(!isPdf(chosen))
    if (isPdf(chosen)) setFile(chosen)
  }

  function copyAddress() {
    copyText(PRIVATE_ADDRESS).then(
      () => setCopyState('copied'),
      () => setCopyState('failed'),
    )
  }

  return (
    <Modal title="Your proforma" onClose={onClose} centered>
      <div className={styles.options}>
        <Reveal isOpen={method === 'forward'}>
          <div className={styles.address}>
            <div>
              <p aria-live="polite">
                {copyState === 'copied'
                  ? 'Address copied'
                  : copyState === 'failed'
                    ? 'Press and hold the address to copy it'
                    : 'Your private address'}
              </p>
              <strong>{PRIVATE_ADDRESS}</strong>
            </div>
            <button type="button" className={styles.copy} aria-label="Copy address" onClick={copyAddress}>
              <img src={copyIcon} alt="" />
            </button>
          </div>
        </Reveal>

        {methods.map(({ id, title, note }) => (
          <div key={id} className={styles.option}>
            <label className={styles.method}>
              <input
                type="radio"
                name="proforma-method"
                checked={method === id}
                onChange={() => setMethod(id)}
              />
              <img src={method === id ? radioOnIcon : radioOffIcon} alt="" />
              <span>
                <strong>{title}</strong>
                <span>{note}</span>
              </span>
            </label>

            {id === 'upload' && (
              <Reveal isOpen={method === 'upload'}>
                {file ? (
                <div className={styles.file}>
                  <img src={fileIcon} alt="" />
                  <div>
                    <strong>{file.name}</strong>
                    <p>
                      <img src={checkIcon} alt="" />
                      Uploaded · {formatSize(file.size)}
                    </p>
                  </div>
                  <button type="button" aria-label="Remove file" onClick={() => setFile(null)}>
                    <img src={removeIcon} alt="" />
                  </button>
                </div>
              ) : (
                <label className={styles.upload}>
                  <input type="file" accept="application/pdf,.pdf" onChange={chooseFile} />
                  <img src={uploadIcon} alt="" />
                  <span role="status">{isWrongType ? 'That is not a PDF. Choose a PDF' : 'Choose a PDF'}</span>
                </label>
                )}
              </Reveal>
            )}
          </div>
        ))}

        <label className={styles.benchmark}>
          <span>
            <strong>Add my figures to the benchmark</strong>
            <span>
              Anonymised and pooled with other owners. It sharpens the usual range for everyone, you
              included.
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={sharesFigures}
            onChange={(event) => setSharesFigures(event.target.checked)}
          />
        </label>
      </div>

      <p className={styles.privacy}>
        Only you see your figures. Aira does not contact your manager about costs unless you ask it to.
      </p>

      <button
        type="button"
        className={styles.submit}
        disabled={method === 'upload' && !file}
        onClick={onContinue}
      >
        {method === 'forward' ? 'I have sent it' : file ? 'Continue' : 'Upload'}
      </button>
    </Modal>
  )
}
