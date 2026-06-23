(function () {
    'use strict';

    /* ============================================
       Referencias a elementos del DOM
       ============================================ */
    var secciones = document.querySelectorAll('[data-seccion]');
    var grupos = document.querySelectorAll('[data-grupo]');
    var cabeceraLinea = document.getElementById('cabeceraLinea');
    var checkTransferencia = document.getElementById('checkTransferencia');
    var transferencia = document.getElementById('transferencia');
    var aliasCampo = document.getElementById('alias');
    var whatsappAgregar = document.getElementById('whatsappAgregar');
    var whatsappLista = document.getElementById('whatsappLista');
    var portadaZona = document.getElementById('portadaZona');
    var portadaInput = document.getElementById('portadaInput');
    var portadaPreview = document.getElementById('portadaPreview');
    var portadaImagen = document.getElementById('portadaImagen');
    var portadaCambiar = document.getElementById('portadaCambiar');
    var portadaQuitar = document.getElementById('portadaQuitar');
    var galeriaZona = document.getElementById('galeriaZona');
    var galeriaInput = document.getElementById('galeriaInput');
    var galeriaGrid = document.getElementById('galeriaGrid');
    var galeriaContador = document.getElementById('galeriaContador');
    var enviarBtn = document.getElementById('enviarBtn');
    var toast = document.getElementById('toast');

    var whatsappCount = 1;
    var galeriaFotos = [];
    var MAX_FOTOS = 10;
    var MAX_WHATSAPP = 5;
    var toastTimer = null;

    /* ============================================
       Animación de entrada de secciones
       ============================================ */
    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                /* Pequeño retraso escalonado para cada sección */
                var idx = Array.prototype.indexOf.call(secciones, entry.target);
                setTimeout(function () {
                    entry.target.classList.add('seccion__visible');
                }, idx * 60);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });

    secciones.forEach(function (seccion) {
        observer.observe(seccion);
    });

    /* Expandir línea decorativa de la cabecera al cargar */
    setTimeout(function () {
        cabeceraLinea.classList.add('cabecera__linea__expandida');
    }, 300);

    /* ============================================
       Efecto focus en grupos de campos
       ============================================ */
    grupos.forEach(function (grupo) {
        var campo = grupo.querySelector('.campo');
        if (!campo) return;
        campo.addEventListener('focus', function () {
            grupo.classList.add('grupo__foco');
        });
        campo.addEventListener('blur', function () {
            grupo.classList.remove('grupo__foco');
        });
    });

    /* ============================================
       Toggle de Transferencia
       ============================================ */
    checkTransferencia.addEventListener('change', function () {
        if (this.checked) {
            aliasCampo.setAttribute('required', '');
            transferencia.classList.add('transferencia__visible');
            /* Enfocar el alias después de la animación */
            setTimeout(function () {
                aliasCampo.focus();
            }, 350);
        } else {
            aliasCampo.removeAttribute('required');
            transferencia.classList.remove('transferencia__visible');
            /* Limpiar posible error */
            aliasCampo.classList.remove('campo__error');
            var aliasError = document.querySelector('[data-error="alias"]');
            if (aliasError) aliasError.classList.remove('error__visible');
        }
    });

    /* ============================================
       Agregar / eliminar números de WhatsApp
       ============================================ */
    whatsappAgregar.addEventListener('click', function () {
        var total = whatsappLista.querySelectorAll('[data-whatsapp-item]').length;
        if (total >= MAX_WHATSAPP) {
            mostrarToast('Máximo ' + MAX_WHATSAPP + ' números permitidos');
            return;
        }
        whatsappCount++;
        var item = document.createElement('div');
        item.className = 'whatsapp__item';
        item.setAttribute('data-whatsapp-item', '');
        item.innerHTML =
            '<input class="campo whatsapp__campo" type="tel" id="whatsapp' + whatsappCount + '" name="whatsapp_' + whatsappCount + '" placeholder="1112345678" inputmode="numeric">' +
            '<button class="whatsapp__eliminar" type="button" data-eliminar aria-label="Eliminar número">&times;</button>';
        whatsappLista.appendChild(item);

        /* Animar entrada */
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                item.classList.add('whatsapp__item__visible');
            });
        });

        /* Enfocar el nuevo campo */
        item.querySelector('input').focus();

        /* Ocultar botón si se alcanza el máximo */
        if (whatsappLista.querySelectorAll('[data-whatsapp-item]').length >= MAX_WHATSAPP) {
            whatsappAgregar.classList.add('whatsapp__agregar__oculto');
        }
    });

    /* Delegación: eliminar número de WhatsApp */
    whatsappLista.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-eliminar]');
        if (!btn) return;
        var item = btn.closest('[data-whatsapp-item]');
        item.classList.remove('whatsapp__item__visible');
        setTimeout(function () {
            item.remove();
            var total = whatsappLista.querySelectorAll('[data-whatsapp-item]').length;
            if (total < MAX_WHATSAPP) {
                whatsappAgregar.classList.remove('whatsapp__agregar__oculto');
            }
        }, 350);
    });

    /* ============================================
       Portada: subir, preview, quitar
       ============================================ */
    function abrirSelectorPortada() {
        portadaInput.click();
    }

    portadaZona.addEventListener('click', abrirSelectorPortada);
    portadaZona.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            abrirSelectorPortada();
        }
    });

    portadaCambiar.addEventListener('click', function (e) {
        e.stopPropagation();
        abrirSelectorPortada();
    });

    portadaQuitar.addEventListener('click', function (e) {
        e.stopPropagation();
        portadaPreview.classList.remove('portada__preview__visible');
        portadaZona.style.display = '';
        portadaInput.value = '';
    });

    portadaInput.addEventListener('change', function () {
        if (this.files && this.files[0]) {
            leerImagen(this.files[0], function (src) {
                portadaImagen.src = src;
                portadaZona.style.display = 'none';
                portadaPreview.classList.add('portada__preview__visible');
            });
        }
    });

    /* Drag & drop para portada */
    portadaZona.addEventListener('dragover', function (e) {
        e.preventDefault();
        this.classList.add('portada__zona__arrastrar');
    });
    portadaZona.addEventListener('dragleave', function () {
        this.classList.remove('portada__zona__arrastrar');
    });
    portadaZona.addEventListener('drop', function (e) {
        e.preventDefault();
        this.classList.remove('portada__zona__arrastrar');
        var archivos = e.dataTransfer.files;
        if (archivos && archivos[0] && archivos[0].type.startsWith('image/')) {
            leerImagen(archivos[0], function (src) {
                portadaImagen.src = src;
                portadaZona.style.display = 'none';
                portadaPreview.classList.add('portada__preview__visible');
            });
        }
    });

    /* ============================================
       Galería: subir, preview, eliminar
       ============================================ */
    function abrirSelectorGaleria() {
        if (galeriaFotos.length >= MAX_FOTOS) {
            mostrarToast('Máximo ' + MAX_FOTOS + ' fotos permitidas');
            return;
        }
        galeriaInput.click();
    }

    galeriaZona.addEventListener('click', abrirSelectorGaleria);
    galeriaZona.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            abrirSelectorGaleria();
        }
    });

    galeriaInput.addEventListener('change', function () {
        if (!this.files || !this.files.length) return;
        procesarArchivosGaleria(Array.from(this.files));
        this.value = '';
    });

    function procesarArchivosGaleria(archivos) {
        var imagenes = archivos.filter(function (f) { return f.type.startsWith('image/'); });
        var restantes = MAX_FOTOS - galeriaFotos.length;
        var aProcesar = imagenes.slice(0, restantes);

        if (imagenes.length > restantes) {
            mostrarToast('Solo se agregaron ' + restantes + ' de ' + imagenes.length + ' fotos');
        }

        aProcesar.forEach(function (archivo) {
            leerImagen(archivo, function (src) {
                agregarFotoGaleria(src, archivo.name);
            });
        });
    }

    function agregarFotoGaleria(src, nombre) {
        galeriaFotos.push({ src: src, nombre: nombre });
        actualizarContadorGaleria();

        var item = document.createElement('div');
        item.className = 'galeria__item';
        item.setAttribute('data-foto-index', String(galeriaFotos.length - 1));
        item.innerHTML =
            '<img class="galeria__miniatura" src="' + src + '" alt="' + nombre + '">' +
            '<button class="galeria__eliminar" type="button" data-galeria-eliminar aria-label="Eliminar foto">&times;</button>';
        galeriaGrid.appendChild(item);

        /* Animar entrada con doble rAF para garantizar el reflow */
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                item.classList.add('galeria__item__visible');
            });
        });

        /* Bloquear zona si se alcanza el máximo */
        if (galeriaFotos.length >= MAX_FOTOS) {
            galeriaZona.classList.add('galeria__zona__completa');
        }
    }

    function actualizarContadorGaleria() {
        galeriaContador.textContent = galeriaFotos.length + ' / ' + MAX_FOTOS + ' fotos';
    }

    /* Delegación: eliminar foto de galería */
    galeriaGrid.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-galeria-eliminar]');
        if (!btn) return;
        var item = btn.closest('.galeria__item');
        var index = parseInt(item.getAttribute('data-foto-index'), 10);
        item.classList.remove('galeria__item__visible');

        setTimeout(function () {
            item.remove();
            galeriaFotos.splice(index, 1);
            actualizarContadorGaleria();

            /* Reindexar los elementos restantes */
            var items = galeriaGrid.querySelectorAll('.galeria__item');
            items.forEach(function (el, i) {
                el.setAttribute('data-foto-index', String(i));
            });

            /* Desbloquear zona de subida */
            if (galeriaFotos.length < MAX_FOTOS) {
                galeriaZona.classList.remove('galeria__zona__completa');
            }
        }, 350);
    });

    /* Drag & drop para galería */
    galeriaZona.addEventListener('dragover', function (e) {
        e.preventDefault();
        this.classList.add('galeria__zona__arrastrar');
    });
    galeriaZona.addEventListener('dragleave', function () {
        this.classList.remove('galeria__zona__arrastrar');
    });
    galeriaZona.addEventListener('drop', function (e) {
        e.preventDefault();
        this.classList.remove('galeria__zona__arrastrar');
        if (e.dataTransfer.files && e.dataTransfer.files.length) {
            procesarArchivosGaleria(Array.from(e.dataTransfer.files));
        }
    });

    /* ============================================
       Utilidad: leer imagen como DataURL
       ============================================ */
    function leerImagen(archivo, callback) {
        var reader = new FileReader();
        reader.onload = function (e) {
            callback(e.target.result);
        };
        reader.readAsDataURL(archivo);
    }

    /* ============================================
       Validación de campos
       ============================================ */
    function validarCampo(campo) {
        var grupo = campo.closest('[data-grupo]');
        if (!grupo) return true;
        var errorEl = grupo.querySelector('[data-error]');
        if (!errorEl) return true;

        /* Si no es requerido, siempre válido */
        if (!campo.hasAttribute('required')) return true;

        var valor = campo.value.trim();
        if (!valor) {
            campo.classList.add('campo__error');
            errorEl.classList.add('error__visible');
            return false;
        }

        campo.classList.remove('campo__error');
        errorEl.classList.remove('error__visible');
        return true;
    }

    /* Limpiar error mientras escribe */
    document.querySelectorAll('.campo').forEach(function (campo) {
        campo.addEventListener('input', function () {
            if (campo.classList.contains('campo__error')) {
                validarCampo(campo);
            }
        });
    });

    /* ============================================
       Envío del formulario
       ============================================ */
    enviarBtn.addEventListener('click', function () {
        var valido = true;
        var primerError = null;

        /* Validar todos los campos requeridos */
        document.querySelectorAll('.campo[required]').forEach(function (campo) {
            if (!validarCampo(campo)) {
                valido = false;
                if (!primerError) primerError = campo;
            }
        });

        if (!valido) {
            if (primerError) {
                primerError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(function () { primerError.focus(); }, 400);
            }
            mostrarToast('Completa los campos obligatorios', 'error');
            return;
        }

        /* Simular envío */
        enviarBtn.classList.add('enviar__btn__cargando');
        enviarBtn.textContent = 'Enviando...';

        setTimeout(function () {
            enviarBtn.classList.remove('enviar__btn__cargando');
            enviarBtn.textContent = 'Enviar Formulario';
            mostrarToast('Formulario enviado correctamente', 'exito');
        }, 1600);
    });

    /* ============================================
       Toast de notificaciones
       ============================================ */
    function mostrarToast(mensaje, tipo) {
        if (toastTimer) {
            clearTimeout(toastTimer);
            toast.classList.remove('toast__visible');
        }

        toast.textContent = mensaje;
        toast.className = 'toast';

        if (tipo === 'error') {
            toast.classList.add('toast__error');
        } else if (tipo === 'exito') {
            toast.classList.add('toast__exito');
        }

        /* Forzar reflow antes de agregar visible */
        void toast.offsetWidth;
        toast.classList.add('toast__visible');

        toastTimer = setTimeout(function () {
            toast.classList.remove('toast__visible');
            toastTimer = null;
        }, 2800);
    }

    /* ============================================
       Toggle Padrinos
       ============================================ */
    var padrinosToggle = document.getElementById('padrinosToggle');
    var padrinos = document.getElementById('padrinos');
    var padrinosAgregar = document.getElementById('padrinosAgregar');
    var padrinosLista = document.getElementById('padrinosLista');
    var padrinoCount = 1;

    padrinosToggle.addEventListener('click', function () {
        this.classList.toggle('padrinos__toggle--activo');
        padrinos.classList.toggle('padrinos__visible');

        if (padrinos.classList.contains('padrinos__visible')) {
            this.textContent = 'Incluir padrinos';
            setTimeout(function () {
                document.getElementById('padrino').focus();
            }, 350);
        } else {
            this.textContent = '+ Incluir padrinos';
        }
    });

    padrinosAgregar.addEventListener('click', function () {
        padrinoCount++;
        var item = document.createElement('div');
        item.className = 'padrinos__item';
        item.setAttribute('data-padrino-item', '');
        item.innerHTML =
            '<div class="grupo" data-grupo>' +
                '<label class="etiqueta" for="padrino_' + padrinoCount + '">Nombre Padrino <span class="etiqueta__opcional">(Opcional)</span></label>' +
                '<input class="campo" type="text" id="padrino_' + padrinoCount + '" name="padrino_' + padrinoCount + '" placeholder="Nombre del padrino">' +
            '</div>' +
            '<div class="grupo" data-grupo>' +
                '<label class="etiqueta" for="madrina_' + padrinoCount + '">Nombre Madrina <span class="etiqueta__opcional">(Opcional)</span></label>' +
                '<input class="campo" type="text" id="madrina_' + padrinoCount + '" name="madrina_' + padrinoCount + '" placeholder="Nombre de la madrina">' +
            '</div>' +
            '<button class="padrinos__eliminar" type="button" data-padrino-eliminar aria-label="Eliminar padrinos">&times;</button>';
        padrinosLista.appendChild(item);

        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                item.classList.add('padrinos__item__visible');
            });
        });

        var campo = item.querySelector('input');
        if (campo) campo.focus();
    });

    padrinosLista.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-padrino-eliminar]');
        if (!btn) return;
        var item = btn.closest('[data-padrino-item]');
        item.classList.remove('padrinos__item__visible');
        setTimeout(function () {
            item.remove();
        }, 350);
    });

    /* ============================================
       Auto-jump hora: al escribir 2 dígitos pasa a minutos
       ============================================ */
    document.addEventListener('input', function (e) {
        var input = e.target;
        if (!input.classList.contains('hora__input')) return;
        if (input.value.length >= 2) {
            var grupo = input.closest('.hora__grupo');
            if (!grupo) return;
            var inputs = grupo.querySelectorAll('.hora__input');
            if (input === inputs[0] && inputs[1]) {
                inputs[1].focus();
                inputs[1].select();
            }
        }
    });

    /* ============================================
       Toggle "No incluir" por sección
       ============================================ */
    document.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-no-incluir]');
        if (!btn) return;

        var seccion = btn.closest('.seccion');
        if (!seccion) return;

        btn.classList.toggle('seccion__no-incluir--activo');
        seccion.classList.toggle('seccion--desactivada');
    });

})();