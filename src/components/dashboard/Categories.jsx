import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../AuthContext';
import ErrorPage from '../pages/ErrorPage';
import {useTranslation} from "react-i18next";
import { MdDeleteOutline, MdEdit } from 'react-icons/md';
import CategoryForm from '../CategoryForm.jsx';

export default function Categories() {
    const { user, loading: authLoading } = useContext(AuthContext);
    const [categories, setCategories] = useState([]);
    const [error, setError] = useState('');
    const [formOpen, setFormOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const { t } = useTranslation();

    function openNewCategoryForm() {
        setEditingCategory(null);
        setFormOpen(true);
    }

    function openEditCategoryForm(category) {
        setEditingCategory(category);
        setFormOpen(true);
    }

    function saveCategory(category) {
        setCategories((current) => {
            const exists = current.some((item) => item.id === category.id);
            const updated = exists
                ? current.map((item) => item.id === category.id ? { ...item, ...category } : item)
                : [...current, category];
            return updated.sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name));
        });
        setFormOpen(false);
        setEditingCategory(null);
        setError('');
    }

    async function removeCategory(category) {
        try {
            const response = await fetch(`/api/categories/${category.id}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            const result = response.status === 204 ? {} : await response.json();
            if (!response.ok) throw new Error(result.error || 'Error while removing category');

            setCategories((current) => current.filter((item) => item.id !== category.id));
            setError('');
        } catch (requestError) {
            setError(requestError.message);
        }
    }

    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            return;
        }

        const controller = new AbortController();
        let active = true;
        const timeout = setTimeout(() => controller.abort(), 10000);
        setError('');

        fetch('/api/categories', { credentials: 'include', signal: controller.signal })
            .then(async (response) => {
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || 'Nie udało się pobrać kategorii.');
                if (!Array.isArray(result.categories)) throw new Error('Serwer zwrócił nieprawidłowe dane kategorii.');
                return result;
            })
            .then((result) => {
                if (active) setCategories(result.categories);
            })
            .catch((requestError) => {
                if (!active) return;
                setError(requestError.name === 'AbortError' ? 'Backedn error' : requestError.message);
            })
            .finally(() => {
                clearTimeout(timeout);
            });

        return () => {
            active = false;
            clearTimeout(timeout);
            controller.abort();
        };
    }, [user, authLoading]);

    if (authLoading) return <p className="dashboard-message">Sprawdzanie logowania...</p>;
    if (!user) return <ErrorPage title="Błąd 403" message="Zaloguj się, aby zobaczyć kategorie." />;

    return (
        <div className="dashboard-panel categories-page">
            <header className="categories-heading">
                <h1>{t("categories.your")}</h1>
                <button type="button" className="btn link link-button add-btn no-select" onClick={openNewCategoryForm}>
                    {t("categories.create")}
                </button>
            </header>
            {error && (
                <div className="categories-error">
                    <p className="dashboard-error">{error}</p>
                </div>
            )}
            <div className="w-100 flex center-x">
                <div className="list card">
                    {
                        categories.length === 0 ? <p>{t("categories.empty")}</p> :
                        <div>
                            {
                                categories.map((category, index) => (
                                    <div key={category.id}>
                                        <div className="category-entry w-100 flex row">
                                            <div className="category-info flex row">
                                                <div className="color-box" style={{ background: category.color }} />
                                                <p className="title">{category.name}</p>
                                            </div>
                                            <div className="category-actions flex row">
                                                <button type="button" className="category-action edit" onClick={() => openEditCategoryForm(category)} aria-label={t('categories.edit')} title={t('categories.edit')}>
                                                    <MdEdit aria-hidden="true" />
                                                </button>
                                                <button type="button" className="category-action remove" onClick={() => removeCategory(category)} aria-label={t('categories.remove')} title={t('categories.remove')}>
                                                    <MdDeleteOutline aria-hidden="true" />
                                                </button>
                                            </div>
                                        </div>
                                        {index < categories.length - 1 && <hr className="category-divider" />}
                                    </div>
                                ))
                            }
                        </div>
                    }
                </div>
            </div>
            {formOpen && <CategoryForm category={editingCategory} onClose={() => setFormOpen(false)} onSave={saveCategory} />}
        </div>
    );
}
