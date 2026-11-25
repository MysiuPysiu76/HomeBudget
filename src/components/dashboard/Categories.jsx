import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../AuthContext';
import ErrorPage from '../pages/ErrorPage';
import {useTranslation} from "react-i18next";
import { MdDeleteOutline, MdEdit } from 'react-icons/md';

export default function Categories() {
    const { user, loading: authLoading } = useContext(AuthContext);
    const [categories, setCategories] = useState([]);
    const [error, setError] = useState('');
    const [reload, setReload] = useState(0);
    const { t } = useTranslation();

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
                return await response.json();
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
    }, [user, authLoading, reload]);

    return (
        <div className="dashboard-panel categories-page">
            <header className="categories-heading">
                <h1>{t("categories.your")}</h1>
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
        </div>
    );
}
