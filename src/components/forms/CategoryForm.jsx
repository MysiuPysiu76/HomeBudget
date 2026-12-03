import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import InputBox from '../InputBox.jsx';

export default function CategoryForm({ category, onClose, onSave }) {
    const { t } = useTranslation();
    const [name, setName] = useState(category?.name || '');
    const [type, setType] = useState(category?.type || 'expense');
    const [color, setColor] = useState(category?.color || '#64766A');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setSaving(true);

        try {
            const response = await fetch(category ? `/api/categories/${category.id}` : '/api/categories', {
                method: category ? 'PUT' : 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name.trim(), type, color }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || t('categories.form.saveError'));
            onSave(result.category || result);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="category-modal-backdrop" onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
        }}>
            <section className="category-modal" role="dialog" aria-modal="true" aria-labelledby="category-form-title">
                <h2 id="category-form-title">
                    {category ? t('categories.form.editTitle') : t('categories.form.addTitle')}
                </h2>

                <form onSubmit={handleSubmit}>
                    <InputBox
                        name={t('categories.form.name')}
                        id="category-name"
                        type="text"
                        value={t(name)}
                        onChange={(event) => setName(event.target.value)}
                        maxLength={100}
                        required
                        autoFocus />

                    <label htmlFor="category-type">{t('categories.form.type')}</label>
                    <select
                        id="category-type"
                        value={type}
                        onChange={(event) => setType(event.target.value)}
                        disabled={Boolean(category)}>
                        <option value="expense">{t('categories.form.expense')}</option>
                        <option value="income">{t('categories.form.income')}</option>
                    </select>

                    <InputBox
                        name={t('categories.form.color')}
                        id="category-color"
                        type="color"
                        value={color}
                        onChange={(event) => setColor(event.target.value)}
                        required
                    />

                    {error && <p className="category-form-error" role="alert">{error}</p>}

                    <div className="category-form-actions">
                        <button type="button" className="category-cancel" onClick={onClose} disabled={saving}>
                            {t('categories.form.cancel')}
                        </button>
                        <button type="submit" className="category-save" disabled={saving}>
                            {saving ? t('categories.form.saving') : t('categories.form.save')}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
