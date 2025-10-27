
if (module.hot) {
	module.hot.accept();
}
const dom = document.createElement('div');
dom.innerHTML = 'Hello, World!';
document.body.appendChild(dom);
