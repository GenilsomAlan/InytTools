class CustomFooter extends HTMLElement {
    connectedCallback() {
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                footer {
                    background-color: #111;
                    color: white;
                    padding: 2rem 0;
                }
                
                .footer-container {
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 0 2rem;
                    text-align: center;
                }
                
                .footer-text {
                    color: #aaa;
                    font-size: 0.9rem;
                }
                
                .footer-link {
                    color: #ec4899;
                    text-decoration: none;
                    transition: color 0.2s;
                }
                
                .footer-link:hover {
                    color: #ec4899;
                }
                
                .social-links {
                    display: flex;
                    justify-content: center;
                    gap: 1.5rem;
                    margin-top: 1rem;
                }
                
                .social-link {
                    color: white;
                    transition: color 0.2s;
                }
                
                .social-link:hover {
                    color: rgb(239, 68, 68);
                }
            </style>
            
            <footer>
                <div class="footer-container">
                    <p class="footer-text">By <a href="./whatim.html" class="footer-link">Genilson Alan</a> - Hosted on Vercel</p>
                    <div class="social-links">
                        <a href="#" class="social-link"><i data-feather="github"></i></a>
                        <a href="#" class="social-link"><i data-feather="twitter"></i></a>
                        <a href="#" class="social-link"><i data-feather="linkedin"></i></a>
                        <a href="#" class="social-link"><i data-feather="mail"></i></a>
                    </div>
                </div>
            </footer>
        `;
    }
}

customElements.define('custom-footer', CustomFooter);