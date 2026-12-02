import { useEffect, useRef, useState } from 'react'
import { FileInput } from '../../admin/tailadmin/components/ui/file-input'
import { useTranslations } from '../../admin/tailadmin/i18n'
import './SingleImageUpload.css'

const MAX_SIZE = 5 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export default function SingleImageUpload({ label, value = '', file = null, onChange, disabled = false }) {
    const t = useTranslations('contentAdmin.imageUpload')
    const inputRef = useRef(null)
    const [dragging, setDragging] = useState(false)
    const [error, setError] = useState('')
    const [localPreview, setLocalPreview] = useState('')

    useEffect(() => {
        if (!file) {
            setLocalPreview('')
            return
        }

        const url = URL.createObjectURL(file)
        setLocalPreview(url)
        return () => URL.revokeObjectURL(url)
    }, [file])

    function selectFile(selected) {
        if (!selected || disabled) return

        if (!ALLOWED_TYPES.includes(selected.type)) {
            setError(t('invalidType'))
            return
        }

        if (!selected.size || selected.size > MAX_SIZE) {
            setError(t('tooLarge'))
            return
        }

        setError('')
        onChange(selected, value)
    }

    function handleDrop(event) {
        event.preventDefault()
        setDragging(false)
        if (!disabled) selectFile(event.dataTransfer.files[0])
    }

    const preview = file ? localPreview : value

    return (
        <div className="site-field image-upload">
            <span className="site-field__label">{label}</span>
            <div
                className={`image-upload__zone${dragging ? ' image-upload__zone--dragging' : ''}`}
                onDragEnter={event => {
                    event.preventDefault()
                    if (!disabled) setDragging(true)
                }}
                onDragOver={event => event.preventDefault()}
                onDragLeave={event => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false)
                }}
                onDrop={handleDrop}
            >
                <FileInput
                    ref={inputRef}
                    hidden
                    accept="image/jpeg,image/png,image/webp"
                    disabled={disabled}
                    onChange={event => {
                        selectFile(event.target.files[0])
                        event.target.value = ''
                    }}
                />
                {preview && <img className="image-upload__preview" src={preview} alt={t('preview')} />}
                <p className="image-upload__hint">{t('drop')}</p>
                <button
                    type="button"
                    className="image-upload__choose"
                    disabled={disabled}
                    onClick={() => inputRef.current?.click()}
                >
                    {preview ? t('replace') : t('choose')}
                </button>
                <p className="image-upload__note">{t('formats')}</p>
                {(file || value) && (
                    <button
                        type="button"
                        className="image-upload__remove"
                        disabled={disabled}
                        onClick={() => {
                            setError('')
                            onChange(null, '')
                        }}
                    >
                        {t('remove')}
                    </button>
                )}
            </div>
            {error && <p className="site-error" role="alert">{error}</p>}
        </div>
    )
}
