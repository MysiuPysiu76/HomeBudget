import {useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';
import InputBox from '../InputBox.jsx';

function getToday() {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function TransactionForm({onClose, onSave}) {
    const {t} = useTranslation();
    const [categories, setCategories] = useState([]);
    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [type, setType] = useState('expense');
    const [categoryId, setCategoryId] = useState('');
    const [amount, setAmount] = useState('');
    const [transactionDate, setTransactionDate] = useState(getToday);
    const [title, setTitle] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const matchingCategories = categories.filter((category) => category.type === type);

    useEffect(() => {
        const controller = new AbortController();

        fetch('/api/categories', {credentials: 'include', signal: controller.signal})
            .then(async (response) => {
                const result = await response.json();
                if (!response.ok || !Array.isArray(result.categories)) {
                    throw new Error(t('transactions.form.categoriesError'));
                }
                return result.categories;
            })
            .then((rows) => {
                setCategories(rows);
                setCategoryId(String(rows.find((category) => category.type === 'expense')?.id || ''));
            })
            .catch((requestError) => {
                if (requestError.name !== 'AbortError') setError(t('transactions.form.categoriesError'));
            })
            .finally(() => setCategoriesLoading(false));

        return () => controller.abort();
    }, [t]);

    function changeType(event) {
        const nextType = event.target.value;
        setType(nextType);
        setCategoryId(String(categories.find((category) => category.type === nextType)?.id || ''));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setSaving(true);

        try {
            const response = await fetch('/api/transactions', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                credentials: 'include',
                body: JSON.stringify({
                    categoryId: Number(categoryId),
                    type,
                    amount: Math.round(Number(amount) * 100),
                    transactionDate,
                    title: title.trim(),
                }),
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok || !result.transaction) {
                throw new Error(t('transactions.form.saveError'));
            }

            onSave(result.transaction);
            onClose();
        } catch {
            setError(t('transactions.form.saveError'));
        } finally {
            setSaving(false);
        }
    }

    return (<div className="category-modal-backdrop" onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
    }}>
        <section className="category-modal" role="dialog" aria-modal="true"
                 aria-labelledby="transaction-form-title">
            <h2 id="transaction-form-title">{t('transactions.form.addTitle')}</h2>

            <form onSubmit={handleSubmit}>
                <label htmlFor="transaction-type">{t('transactions.form.type')}</label>
                <select id="transaction-type" value={type} onChange={changeType}>
                    <option value="expense">{t('categories.form.expense')}</option>
                    <option value="income">{t('categories.form.income')}</option>
                </select>

                <label htmlFor="transaction-category">{t('transactions.form.category')}</label>
                <select
                    id="transaction-category"
                    value={categoryId}
                    onChange={(event) => setCategoryId(event.target.value)}
                    disabled={categoriesLoading || matchingCategories.length === 0}
                    required>
                    <option value="" disabled>
                        {categoriesLoading ? t('transactions.form.loadingCategories') : t('transactions.form.chooseCategory')}
                    </option>
                    {matchingCategories.map((category) => (
                        <option key={category.id} value={category.id}>{t(category.name)}</option>))}
                </select>

                <InputBox
                    name={t('transactions.form.amount')}
                    id="transaction-amount"
                    type="number"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    min="0.01"
                    step="0.01"
                    required/>
                <InputBox
                    name={t('transactions.form.date')}
                    id="transaction-date"
                    type="date"
                    value={transactionDate}
                    onChange={(event) => setTransactionDate(event.target.value)}
                    required/>
                <InputBox
                    name={t('transactions.form.description')}
                    id="transaction-title"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    maxLength={500}/>

                {matchingCategories.length === 0 && !categoriesLoading && !error && (
                    <p className="category-form-error">{t('transactions.form.noCategories')}</p>)}
                {error && <p className="category-form-error" role="alert">{error}</p>}

                <div className="category-form-actions">
                    <button type="button" className="category-cancel" onClick={onClose} disabled={saving}>
                        {t('categories.form.cancel')}
                    </button>
                    <button type="submit" className="category-save"
                            disabled={saving || categoriesLoading || matchingCategories.length === 0}>
                        {saving ? t('categories.form.saving') : t('transactions.form.add')}
                    </button>
                </div>
            </form>
        </section>
    </div>);
}
