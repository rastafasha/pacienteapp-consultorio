import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GridHomeComponent } from './grid-home/grid-home.component';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { CategoriasComponent } from './categorias/categorias.component';
import { PublicidadComponent } from './publicidad/publicidad.component';
import { CitasComponent } from './citas/citas.component';
import { SignosvitalesComponent } from './signosvitales/signosvitales.component';
import { SharedModule } from '../shared/shared.module';
import { ModalInstruccionesComponent } from './modal-instrucciones/modal-instrucciones.component';
import { CitaCardComponent } from './cita-card/cita-card.component';
import { ModalInicialComponent } from './modal-inicial/modal-inicial.component';
import { VideoLlamadaSalaComponent } from './video-llamada-sala/video-llamada-sala.component';
import { ReproductorConsultaComponent } from './reproductor-consulta/reproductor-consulta.component';



@NgModule({ declarations: [
        GridHomeComponent,
        CategoriasComponent,
        PublicidadComponent,
        CitasComponent,
        SignosvitalesComponent,
        ModalInstruccionesComponent,
        CitaCardComponent,
        ModalInicialComponent,
        VideoLlamadaSalaComponent,
        ReproductorConsultaComponent
    ],
    exports: [
        GridHomeComponent,
        CategoriasComponent,
        PublicidadComponent,
        CitasComponent,
        SignosvitalesComponent,
        ModalInstruccionesComponent,
        CitaCardComponent,
        ModalInicialComponent,
        VideoLlamadaSalaComponent,
        ReproductorConsultaComponent
    ], imports: [
        CommonModule,
        RouterModule,
        SharedModule
    ], providers: [provideHttpClient(withInterceptorsFromDi())] })
export class ComponentsModule { }
