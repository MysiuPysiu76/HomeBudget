import {useContext, useEffect, useState} from 'react';
import {AuthContext} from '../../AuthContext';
import {useTranslation} from "react-i18next";
import CategoryForm from './forms/CategoryForm.jsx';
import CategoryEntry from "./entries/CategoryEntry.jsx";
import '../../css/dashboard/category.css';

export default function Categories() {
    const {user, loading: authLoading} = useContext(AuthContext);
    const [categories, setCategories] = useState([]);
    const [error, setError] = useState('');
    const [formOpen, setFormOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const {t} = useTranslation();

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
            const updated = exists ? current.map((item) => item.id === category.id ? {...item, ...category} : item) : [...current, category];
            return updated.sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name));
        });
        setFormOpen(false);
        setEditingCategory(null);
        setError('');
    }

    useEffect(() => {
        if (authLoading) return;
        if (!user) return;

        const controller = new AbortController();
        let active = true;
        const timeout = setTimeout(() => controller.abort(), 10000);

        fetch('/api/categories', {credentials: 'include', signal: controller.signal})
            .then(async (response) => {
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || t("error.fetch"));
                if (!Array.isArray(result.categories)) throw new Error('Incorrect data');
                return result;
            }).then((result) => {
                if (active) setCategories(result.categories);
            }).catch((requestError) => {
                if (!active) return;
                setError(requestError.name === 'AbortError' ? 'Backend error' : requestError.message);
            }).finally(() => {
                clearTimeout(timeout);
            });

        return () => {
            active = false;
            clearTimeout(timeout);
            controller.abort();
        };
    }, [user, authLoading]);

    return (<div className="dashboard-panel categories-page">
        <header className="categories-heading flex center-y space-beetwen-x">
            <h1>{t("categories.your")}</h1>
            <button type="button" className="btn link link-button add-btn no-select" onClick={openNewCategoryForm}>{t("categories.create")}</button>
        </header>
        {error && (<div className="categories-error flex center-x center-y">
            <p className="dashboard-error">{error}</p>
        </div>)}
        <div className="w-100 flex center-x">
            <div className="list card">
                {categories.length === 0 ? <p>{t("categories.empty")}</p> : <div>
                    {categories.map((c, index) =>
                        <div>
                            <CategoryEntry key={c.id} category={c} setError={setError} updateCategories={setCategories} openEdit={openEditCategoryForm}/>
                            {index < categories.length - 1 && <hr className="divider"/>}
                    </div>)}
                </div>}
            </div>
        </div>
        {formOpen && <CategoryForm category={editingCategory} onClose={() => setFormOpen(false)} onSave={saveCategory}/>}
    </div>);
}
