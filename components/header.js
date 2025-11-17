class CustomHeader extends HTMLElement {
    connectedCallback() {
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                header {
                    background-color: white;
                    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
                    position: sticky;
                    top: 0;
                    z-index: 50;
                }
                
                .header-container {
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 1rem 2rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                
                .logo {
                    font-size: 1.5rem;
                    font-weight: 700;
                    color: rgb(239, 68, 68);
                    text-decoration: none;
                }
                
                .nav-links {
                    display: flex;
                    gap: 1.5rem;
                }
                
                .nav-link {
                    color: #333;
                    text-decoration: none;
                    font-weight: 500;
                    transition: color 0.2s;
                }
                
                .nav-link:hover {
                    color: rgb(239, 68, 68);
                }
                
                @media (max-width: 768px) {
                    .header-container {
                        padding: 1rem;
                    }
                    
                    .nav-links {
                        display: none;
                    }
                }
            </style>
            
            <header>
                <div class="header-container">
                    <a href="/" class="logo">Inyttools</a>
                    <nav class="nav-links">
                        <a href="/" class="nav-link">Home</a>
                        <a href="./whatim.html" class="nav-link">About</a>
                        <a href="./tools.html" class="nav-link">Ferramentas</a>
                        <a href="#" class="nav-link">Contact</a>
                    </nav>
                </div>
            </header>
        `;
    }
}

customElements.define('custom-header', CustomHeader);