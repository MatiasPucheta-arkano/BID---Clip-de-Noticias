# Diagrama de base de datos (Dataverse)

Generado desde los metadatos reales de la solución `BIDAPP` (pac solution export). Solo columnas `cr1dc_*` y relaciones entre tablas del proyecto.

| Tabla | Nombre |
|---|---|
| `cr1dc_analysiscriteria` | Criterios de análisis |
| `cr1dc_applicationuser` | Usuario de la aplicación |
| `cr1dc_country` | País |
| `cr1dc_distribution` | Distribución |
| `cr1dc_execution` | Ejecución |
| `cr1dc_group` | Grupo |
| `cr1dc_groupmember` | Miembro de grupo |
| `cr1dc_news` | Noticia |
| `cr1dc_newsanalysis` | Análisis de noticia |
| `cr1dc_newssource` | Medio de noticia |
| `cr1dc_processlog` | Log de proceso |
| `cr1dc_report` | Reporte |
| `cr1dc_reportnews` | Noticia del reporte |
| `cr1dc_source` | Fuente |

```mermaid
erDiagram
    cr1dc_applicationuser ||--o{ cr1dc_execution : "cr1dc_triggeredby"
    cr1dc_applicationuser ||--o{ cr1dc_group : "cr1dc_reviewer"
    cr1dc_applicationuser ||--o{ cr1dc_groupmember : "cr1dc_user"
    cr1dc_applicationuser ||--o{ cr1dc_report : "cr1dc_reviewedby"
    cr1dc_country ||--o{ cr1dc_execution : "cr1dc_country"
    cr1dc_country ||--o{ cr1dc_group : "cr1dc_country"
    cr1dc_country ||--o{ cr1dc_news : "cr1dc_country"
    cr1dc_country ||--o{ cr1dc_source : "cr1dc_country"
    cr1dc_execution ||--o{ cr1dc_newsanalysis : "cr1dc_execution"
    cr1dc_execution ||--o{ cr1dc_processlog : "cr1dc_execution"
    cr1dc_execution ||--o{ cr1dc_report : "cr1dc_execution"
    cr1dc_group ||--o{ cr1dc_analysiscriteria : "cr1dc_group"
    cr1dc_group ||--o{ cr1dc_execution : "cr1dc_group"
    cr1dc_group ||--o{ cr1dc_groupmember : "cr1dc_group"
    cr1dc_group ||--o{ cr1dc_newsanalysis : "cr1dc_group"
    cr1dc_group ||--o{ cr1dc_report : "cr1dc_group"
    cr1dc_news ||--o{ cr1dc_newsanalysis : "cr1dc_news"
    cr1dc_news ||--o{ cr1dc_newssource : "cr1dc_news"
    cr1dc_newsanalysis ||--o{ cr1dc_reportnews : "cr1dc_newsanalysis"
    cr1dc_report ||--o{ cr1dc_distribution : "cr1dc_report"
    cr1dc_report ||--o{ cr1dc_reportnews : "cr1dc_report"
    cr1dc_source ||--o{ cr1dc_newssource : "cr1dc_source"
    cr1dc_analysiscriteria {
        guid id PK
        memo cr1dc_criticalityprompt
        memo cr1dc_exclusions
        lookup cr1dc_group FK
        memo cr1dc_immediatedeliveryprompt
        bool cr1dc_isactive
        string cr1dc_name
        memo cr1dc_parameters
        memo cr1dc_relevanceprompt
        memo cr1dc_taxonomy
        memo cr1dc_topics
        int cr1dc_version
    }
    cr1dc_applicationuser {
        guid id PK
        string cr1dc_displayname
        string cr1dc_email
        string cr1dc_entraobjectid
        bool cr1dc_isactive
        choice cr1dc_role
    }
    cr1dc_country {
        guid id PK
        bool cr1dc_isactive
        string cr1dc_name
        string cr1dc_representation
        string cr1dc_timezone
    }
    cr1dc_distribution {
        guid id PK
        choice cr1dc_channel
        memo cr1dc_errormessage
        string cr1dc_name
        lookup cr1dc_report FK
        datetime cr1dc_senton
        choice cr1dc_status
    }
    cr1dc_execution {
        guid id PK
        lookup cr1dc_country FK
        int cr1dc_errorcount
        choice cr1dc_executiontype
        datetime cr1dc_finishedon
        lookup cr1dc_group FK
        string cr1dc_name
        int cr1dc_newsanalyzed
        int cr1dc_newsfound
        int cr1dc_reportsgenerated
        datetime cr1dc_startedon
        choice cr1dc_status
        lookup cr1dc_triggeredby FK
    }
    cr1dc_group {
        guid id PK
        lookup cr1dc_country FK
        memo cr1dc_description
        choice cr1dc_distributionchannel
        multiselectpicklist cr1dc_executiondays
        string cr1dc_executiontime
        choice cr1dc_frequency
        bool cr1dc_isactive
        int cr1dc_maxnews
        string cr1dc_name
        choice cr1dc_reportformat
        bool cr1dc_requireshumanreview
        lookup cr1dc_reviewer FK
        bool cr1dc_showdateandsource
        bool cr1dc_showimplications
        bool cr1dc_showlink
        bool cr1dc_showrelevance
        bool cr1dc_showsummary
    }
    cr1dc_groupmember {
        guid id PK
        lookup cr1dc_group FK
        bool cr1dc_isactive
        string cr1dc_name
        lookup cr1dc_user FK
    }
    cr1dc_news {
        guid id PK
        lookup cr1dc_country FK
        string cr1dc_dedupkey
        datetime cr1dc_publishedon
        string cr1dc_rawfileurl
        int cr1dc_sourcecount
        memo cr1dc_summary
        string cr1dc_title
        string cr1dc_topic
    }
    cr1dc_newsanalysis {
        guid id PK
        datetime cr1dc_analyzedon
        int cr1dc_criteriaversion
        lookup cr1dc_execution FK
        lookup cr1dc_group FK
        memo cr1dc_implications
        bool cr1dc_isimmediate
        string cr1dc_name
        lookup cr1dc_news FK
        choice cr1dc_relevancelevel
        memo cr1dc_relevancereason
        int cr1dc_relevancescore
        choice cr1dc_userfeedback
    }
    cr1dc_newssource {
        guid id PK
        datetime cr1dc_extractedon
        string cr1dc_name
        lookup cr1dc_news FK
        string cr1dc_originaltitle
        string cr1dc_originalurl
        datetime cr1dc_publishedon
        lookup cr1dc_source FK
    }
    cr1dc_processlog {
        guid id PK
        lookup cr1dc_execution FK
        memo cr1dc_message
        string cr1dc_name
        choice cr1dc_severity
        string cr1dc_step
        memo cr1dc_technicaldetail
        choice cr1dc_workflow
    }
    cr1dc_report {
        guid id PK
        lookup cr1dc_execution FK
        lookup cr1dc_group FK
        memo cr1dc_htmlbody
        string cr1dc_name
        choice cr1dc_reportformat
        choice cr1dc_reporttype
        lookup cr1dc_reviewedby FK
        datetime cr1dc_reviewedon
        choice cr1dc_status
    }
    cr1dc_reportnews {
        guid id PK
        int cr1dc_displayorder
        memo cr1dc_editedimplications
        memo cr1dc_editedrelevancereason
        memo cr1dc_editedsummary
        string cr1dc_editedtitle
        bool cr1dc_included
        string cr1dc_name
        lookup cr1dc_newsanalysis FK
        lookup cr1dc_report FK
    }
    cr1dc_source {
        guid id PK
        lookup cr1dc_country FK
        string cr1dc_credentialreference
        bool cr1dc_isactive
        datetime cr1dc_lastexecutionon
        choice cr1dc_lastexecutionstatus
        string cr1dc_name
        bool cr1dc_requiresauthentication
        choice cr1dc_sourcetype
        string cr1dc_url
    }
```
