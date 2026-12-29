"""Page Object da tela Entrar (app/entrar.html).

A tela não usa <input>: os campos Usuário e Senha são blocos `.cl-digits` (componente DigitField) que
recebem os números digitados pelo controle remoto, pelo teclado do computador ou pelo teclado da tela.
O campo que recebe os números é o que tem a classe `is-active` (mostra o cursor piscando)."""


class TelaEntrar:
    def __init__(self, page):
        self.page = page

    def campo(self, rotulo):
        """O bloco do campo pelo rótulo ("Usuário" ou "Senha")."""
        return self.page.locator(f'.cl-digits[aria-label="{rotulo}"]')

    def esperar_pronta(self):
        # A tela só escuta o teclado depois de desenhada (o cursor aparece): digitar antes perdia números (#73).
        self.page.wait_for_selector('.cl-digits__caret', timeout=15000)
        self.page.wait_for_load_state('load')
        self.page.wait_for_timeout(150)

    def quantos_numeros(self, rotulo):
        """Quantos números o campo mostra (a senha aparece como bolinhas, cada bolinha é um número)."""
        c = self.campo(rotulo)
        if c.locator('.cl-digits__ph').count():
            return 0
        return len(self._sem_espacos(c.locator('.cl-digits__value').inner_text()))

    @staticmethod
    def _sem_espacos(texto):
        """Tira o espaço comum e o espaço fino (usado em valor longo, como o celular de 13 números) entre os caracteres."""
        return texto.translate({ord(x): None for x in ' \u2009\u00a0'}).strip()

    def texto_do_campo(self, rotulo):
        c = self.campo(rotulo)
        if c.locator('.cl-digits__ph').count():
            return ''
        return self._sem_espacos(c.locator('.cl-digits__value').inner_text())

    def campo_que_recebe(self):
        """Rótulo do campo que está recebendo os números (o que tem o cursor)."""
        return self.page.locator('.cl-digits.is-active').get_attribute('aria-label')

    def campo_em_foco(self):
        """Rótulo do campo com o anel de foco do navegador/controle (vazio se o foco não está num campo)."""
        return self.page.evaluate(
            "() => { const a = document.activeElement; const c = a && a.closest && a.closest('.cl-digits');"
            " return c ? c.getAttribute('aria-label') : ''; }")

    def focar(self, rotulo):
        """Põe o foco do controle no campo, como se o usuário tivesse parado nele."""
        self.campo(rotulo).focus()
