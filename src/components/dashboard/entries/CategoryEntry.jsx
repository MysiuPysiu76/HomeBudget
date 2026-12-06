import {t} from "i18next";
import {MdDeleteOutline, MdEdit} from "react-icons/md";

export default function CategoryEntry({category, setError, updateCategories, openEdit}) {

    async function removeCategory() {
        try {
            const response = await fetch(`/api/categories/${category.id}`, {
                method: 'DELETE', credentials: 'include',
            });
            const result = response.status === 204 ? {} : await response.json();
            if (!response.ok) throw new Error(result.error || 'Error while removing category');

            updateCategories((current) => current.filter(i => i.id !== category.id));
            setError('');
        } catch (requestError) {
            setError(requestError.message);
        }
    }

    return (<div className="category-entry w-100 flex row center-y space-beetwen-x">
        <div className="category-info flex row">
            <div className="color-box" style={{background: category.color}}/>
            <p className="title">{t(category.name)}</p>
        </div>
        <div className="category-actions flex row">
            <button type="button" className="category-action edit grid center-y" onClick={() => openEdit(category)} aria-label={t('categories.edit')} title={t('categories.edit')}>
                <MdEdit aria-hidden="true"/>
            </button>
            <button type="button" className="category-action remove grid center-y" onClick={removeCategory} aria-label={t('categories.remove')} title={t('categories.remove')}>
                <MdDeleteOutline aria-hidden="true"/>
            </button>
        </div>
    </div>);
}