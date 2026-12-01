import { Component, computed, inject, input } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

// Con 3 vacantes o menos, al estudiante se le avisa "¡Últimas vacantes!"
const ULTIMAS_VACANTES = 3;

// Uso: <app-barra-cupos [inscritos]="18" [cupos]="30" />
// · Admin y profesor ven la ocupación completa: barra + "18/30"
// · El estudiante solo ve lo que le sirve: cuántas vacantes quedan
@Component({
  selector: 'app-barra-cupos',
  imports: [],
  templateUrl: './barra-cupos.html',
  styleUrl: './barra-cupos.css',
})
export class BarraCupos {
  private auth = inject(AuthService);

  inscritos = input.required<number>();
  cupos = input.required<number>();

  esEstudiante = computed(() => this.auth.usuario()?.rol === 'estudiante');

  porcentaje = computed(() =>
    this.cupos() > 0 ? Math.min(100, Math.round((Number(this.inscritos()) / Number(this.cupos())) * 100)) : 0
  );

  vacantes = computed(() => Math.max(Number(this.cupos()) - Number(this.inscritos()), 0));

  // verde: normal · naranja: 75% o más · rojo: lleno
  nivel = computed(() => {
    const p = this.porcentaje();
    if (p >= 100) return 'lleno';
    if (p >= 75) return 'alto';
    return 'normal';
  });

  // Mensaje para el estudiante según las vacantes que quedan
  estadoVacantes = computed(() => {
    const v = this.vacantes();
    if (v === 0) return { clase: 'lleno', icono: 'bi-x-circle-fill', texto: 'Sin vacantes' };
    if (v <= ULTIMAS_VACANTES) {
      return { clase: 'alto', icono: 'bi-exclamation-circle-fill', texto: v === 1 ? '¡Última vacante!' : `¡Últimas ${v} vacantes!` };
    }
    return { clase: 'normal', icono: 'bi-check-circle-fill', texto: `Quedan ${v} vacantes` };
  });
}