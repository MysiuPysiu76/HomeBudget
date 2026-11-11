
export default function MainDecorationPane({ name, desc, icon}) {
    return (
        <section className="feature-card">
            <div className="feature-card-heading">
                <span className="feature-icon">{icon}</span>
                <p className="title">{name}</p>
            </div>
            <p className="desc">{desc}</p>
        </section>
    );
}
