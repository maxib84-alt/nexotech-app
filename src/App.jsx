onClick={processClientInput}
                  disabled={isProcessingAI}
                  className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 ml-auto transition"
                >
                  <Sparkles className="w-4 h-4" />
                  {isProcessingAI ? 'Analizando tu proyecto...' : 'Analizar y Armar Solución'}
                </button>
              </div>

              {audioUrl && (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-300 font-medium">{audioFileName || 'Audio cargado'}</span>
                  <audio controls src={audioUrl} className="h-8" />
                </div>
              )}

              {clientProjectResult && (
                <div className="bg-slate-950 border border-sky-500/40 rounded-2xl p-5 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <span className="text-xs bg-sky-500/20 text-sky-300 px-2.5 py-1 rounded-full font-bold">
                        Propuesta para {city} • {clientModeType === 'diy' ? 'Modo DIY' : 'Presupuesto Técnico'}
                      </span>
                      <h3 className="text-xl font-bold text-white mt-2">{clientProjectResult.summary}</h3>
                      <p className="text-xs text-slate-400 italic mt-1">
                        "{clientProjectResult.detectedRequest}"
                      </p>
                    </div>

                    <div className="text-right space-y-0.5">
                      <p className="text-xs text-slate-400">Estimado materiales / equipos</p>
                      <p className="text-lg font-bold text-sky-400">${clientTotalUsd} USD</p>
                      <p className="text-xl font-black text-emerald-400">{formatArs(clientTotalArs)}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white mb-3">
                      Lista de Equipos, Materiales y Precios Estimados en {city}
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-400 uppercase border-b border-slate-800">
                          <tr>
                            <th className="py-2">Equipo / Material</th>
                            <th className="py-2">Dónde buscar / Rubro</th>
                            <th className="py-2 text-right">Cant.</th>
                            <th className="py-2 text-right">Unit. USD</th>
                            <th className="py-2 text-right">Subtotal USD</th>
                            <th className="py-2 text-right">Subtotal ARS</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                          {clientProjectResult.shoppingList.map((item, idx) => {
                            const qty = Number(item.qty || 1);
                            const unit = Number(item.unitPriceUsd || 0);
                            const subUsd = qty * unit;
                            const subArs = Math.round(subUsd * activeRate);
                            return (
                              <tr key={idx}>
                                <td className="py-2.5 pr-3 font-medium text-white">{item.part}</td>
                                <td className="py-2.5 pr-3 text-xs text-emerald-400">{item.store}</td>
                                <td className="py-2.5 text-right">{qty}</td>
                                <td className="py-2.5 text-right text-sky-300">${unit}</td>
                                <td className="py-2.5 text-right font-bold text-sky-400">${subUsd}</td>
                                <td className="py-2.5 text-right font-bold text-emerald-400">
                                  {formatArs(subArs)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {clientModeType === 'diy' && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-sky-400" />
                        Guía Paso a Paso (Explicada en Lenguaje Simple)
                      </h4>
                      <div className="space-y-3">
                        {clientProjectResult.diySteps.map((stepObj, idx) => {
                          const stepText = typeof stepObj === 'string' ? stepObj : stepObj.text;
                          const termOrRule = typeof stepObj === 'object' ? stepObj.termOrRule : '';
                          const plainExplanation =
                            typeof stepObj === 'object' ? stepObj.plainExplanation : '';
                          const referenceQuery =
                            typeof stepObj === 'object' && stepObj.referenceQuery
                              ? stepObj.referenceQuery
                              : `${stepText} ${city}`;

                          return (
                            <div
                              key={idx}
                              className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2"
                            >
                              <p className="text-sm font-semibold text-white">
                                <span className="text-sky-400 font-black mr-1.5">Paso {idx + 1}:</span>
                                {stepText}
                              </p>

                              {(termOrRule || plainExplanation) && (
                                <div className="bg-slate-950/90 border border-sky-500/25 rounded-lg p-3 text-xs space-y-1">
                                  {termOrRule && (
                                    <p className="font-bold text-amber-300">
                                      Norma o concepto: {termOrRule}
                                    </p>
                                  )}
                                  {plainExplanation && (
                                    <p className="text-slate-300 leading-relaxed">{plainExplanation}</p>
                                  )}
                                </div>
                              )}

                              <div className="pt-1">
                                <a
                                  href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(
                                    referenceQuery
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 font-semibold"
                                >
                                  Ver imágenes de referencia <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={downloadClientQuotePdf}
                        className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-3.5 py-2 rounded-lg flex items-center gap-1.5 text-sm"
                      >
                        <FileDown className="w-4 h-4" /> Descargar Presupuesto PDF
                      </button>

                      <button
                        type="button"
                        onClick={copyClientRequest}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 text-sm"
                      >
                        <Copy className="w-4 h-4" /> Copiar Resumen
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('guia')}
                        className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 text-sm"
                      >
                        <Phone className="w-4 h-4" /> Contactar Técnicos en {city}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setClientProjectResult(null);
                        try {
                          localStorage.removeItem(STORAGE_CLIENT_QUOTE_KEY);
                        } catch {
                          // ignora
                        }
                      }}
                      className="text-xs text-slate-400 hover:text-rose-400"
                    >
                      Limpiar resultado
                    </button>
                  </div>

                  {clientCopyToast && (
                    <div className="bg-emerald-500/20 border border-emerald-500 text-emerald-200 px-4 py-2 rounded-lg text-sm flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{clientCopyToast}</span>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ==================== SOLAPA 3: RADAR GAMING ==================== */}
        {activeTab === 'gaming' && (
          <div className="space-y-5">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs uppercase font-bold text-emerald-400">
                    Alertas de Lanzamientos, Stock y Ofertas
                  </span>
                  <h2 className="text-xl font-bold text-white">
                    Radar Gaming (PC, PS5, Xbox & Físico)
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={gamingSearch}
                    onChange={(e) => setGamingSearch(e.target.value)}
                    placeholder="Buscar juego o plataforma..."
                    className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-sm text-white"
                  />
                  {['todos', 'fisico', 'digital'].map((flt) => (
                    <button
                      key={flt}
                      type="button"
                      onClick={() => setGamingFilter(flt)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase ${
                        gamingFilter === flt
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {flt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                {gamesList
                  .filter((g) => {
                    const matchesSearch =
                      !gamingSearch.trim() ||
                      g.title.toLowerCase().includes(gamingSearch.toLowerCase()) ||
                      g.platform.toLowerCase().includes(gamingSearch.toLowerCase());
                    if (!matchesSearch) return false;
                    if (gamingFilter === 'fisico') return g.format.toLowerCase().includes('físico');
                    if (gamingFilter === 'digital') return g.format.toLowerCase().includes('digital');
                    return true;
                  })
                  .map((game) => {
                    const isSubscribed = alertSubscribed.includes(game.id);
                    return (
                      <div
                        key={game.id}
                        className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <span className="text-[11px] bg-sky-500/15 text-sky-300 px-2 py-0.5 rounded-full font-bold">
                            {game.status}
                          </span>
                          <h3 className="font-bold text-white text-base pt-1">{game.title}</h3>
                          <p className="text-xs text-slate-400">
                            Plataformas: <strong className="text-slate-200">{game.platform}</strong>
                          </p>
                          <p className="text-xs text-slate-400">
                            Formato: <strong className="text-slate-200">{game.format}</strong>
                          </p>
                          <p className="text-xs text-amber-300">{game.pcCheck}</p>
                          <p className="text-xs text-emerald-400 font-semibold">{game.cheapestStore}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setAlertSubscribed((prev) =>
                              prev.includes(game.id) ? prev.filter((x) => x !== game.id) : [...prev, game.id]
                            )
                          }
                          className={`w-full py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                            isSubscribed
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-slate-800 hover:bg-slate-700 text-white'
                          }`}
                        >
                          <Bell className="w-3.5 h-3.5" />
                          {isSubscribed ? 'Alerta Activada' : 'Activar Alerta'}
                        </button>
                      </div>
                    );
                  })}
              </div>
            </section>
          </div>
        )}

        {/* ==================== SOLAPA 4: GUÍA LOCAL ==================== */}
        {activeTab === 'guia' && (
          <div className="space-y-5">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs uppercase font-bold text-emerald-400">
                    Directorio de Técnicos y Comercios • {city}
                  </span>
                  <h2 className="text-xl font-bold text-white">
                    Especialistas y Tiendas Cerca de Tu Zona
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={directorySearch}
                    onChange={(e) => setDirectorySearch(e.target.value)}
                    placeholder="Filtrar por especialidad o zona..."
                    className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-sm text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAllCities((prev) => !prev)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold"
                  >
                    {showAllCities ? 'Ver solo mi zona' : `Ver todas las zonas (${localDirectory.length})`}
                  </button>
                  <a
                    href={googleMapsNearbyTechsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1"
                  >
                    <MapPin className="w-3.5 h-3.5" /> Ver en Maps
                  </a>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {(showAllCities ? localDirectory : techniciansForActiveZone)
                  .filter((item) => {
                    if (!directorySearch.trim()) return true;
                    const q = directorySearch.toLowerCase();
                    return (
                      item.name.toLowerCase().includes(q) ||
                      item.specialty.toLowerCase().includes(q) ||
                      item.city.toLowerCase().includes(q) ||
                      (item.zoneDetail || '').toLowerCase().includes(q)
                    );
                  })
                  .map((tech) => {
                    const cleanDigits = String(tech.phone || '').replace(/[^0-9]/g, '');
                    return (
                      <div
                        key={tech.id}
                        className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] bg-emerald-500/15 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                              {tech.badge}
                            </span>
                            <span className="text-xs text-amber-300 font-semibold">{tech.rating}</span>
                          </div>
                          <h3 className="font-bold text-white text-base pt-1">{tech.name}</h3>
                          <p className="text-xs text-sky-400">
                            {tech.city} {tech.zoneDetail ? `• ${tech.zoneDetail}` : ''}
                          </p>
                          <p className="text-xs text-slate-300">{tech.specialty}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
                          {tech.phone && (
                            <a
                              href={`tel:${tech.phone}`}
                              className="bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1"
                            >
                              <Phone className="w-3.5 h-3.5 text-emerald-400" /> {tech.displayPhone}
                            </a>
                          )}
                          {cleanDigits && (
                            <a
                              href={`https://wa.me/${cleanDigits}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1"
                            >
                              WhatsApp
                            </a>
                          )}
                          {tech.email && !tech.phone && (
                            <a
                              href={`mailto:${tech.email}`}
                              className="bg-sky-500 hover:bg-sky-400 text-slate-950 px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1"
                            >
                              <Mail className="w-3.5 h-3.5" /> Contactar
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </section>
          </div>
        )}

        {/* ==================== SOLAPA 5: MESA DE AYUDA & SUGERENCIAS ==================== */}
        {activeTab === 'ayuda' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div>
                <span className="text-xs uppercase font-bold text-sky-400">
                  Canal Directo con Administración
                </span>
                <h2 className="text-xl font-bold text-white">
                  Mesa de Ayuda y Sugerencias
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Enviá consultas técnicas, reportes de fallas o ideas de mejora a{' '}
                  <strong className="text-slate-200">{ADMIN_EMAIL}</strong>.
                </p>
              </div>

              <form onSubmit={handleSendSupportTicket} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSupportType('ayuda')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold ${
                      supportType === 'ayuda'
                        ? 'bg-sky-500/20 border-sky-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    🆘 Mesa de Ayuda
                  </button>
                  <button
                    type="button"
                    onClick={() => setSupportType('sugerencia')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold ${
                      supportType === 'sugerencia'
                        ? 'bg-emerald-500/20 border-emerald-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    💡 Sugerencia / Idea
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Asunto</label>
                  <input
                    type="text"
                    required
                    value={supportSubject}
                    onChange={(e) => setSupportSubject(e.target.value)}
                    placeholder="Ej: Agregar nueva función o reportar un detalle"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Mensaje</label>
                  <textarea
                    rows={4}
                    required
                    value={supportMessage}
                    onChange={(e) => setSupportMessage(e.target.value)}
                    placeholder="Contanos con detalle qué necesitás o qué sugerís..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSendingSupport}
                  className="w-full bg-sky-400 hover:bg-sky-300 text-slate-950 font-extrabold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition"
                >
                  <MessageSquarePlus className="w-4 h-4" />
                  {isSendingSupport ? 'Enviando...' : 'Registrar y Enviar Mensaje'}
                </button>
              </form>

              {supportToast && (
                <div className="bg-emerald-500/20 border border-emerald-500 text-emerald-200 px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{supportToast}</span>
                </div>
              )}
            </section>

            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="font-bold text-white text-base">Mensajes Recientes</h3>
              {supportTickets.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Todavía no hay mensajes registrados en esta sesión.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                  {supportTickets.map((t) => (
                    <div
                      key={t.id}
                      className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-slate-800 text-sky-300">
                          {t.ticket_type === 'sugerencia' ? 'Sugerencia' : 'Ayuda'}
                        </span>
                        <span className="text-[11px] text-emerald-400 font-semibold">{t.status || 'Enviado'}</span>
                      </div>
                      <p className="text-sm font-bold text-white pt-1">{t.subject}</p>
                      <p className="text-xs text-slate-300">{t.message}</p>
                      <p className="text-[11px] text-slate-500">
                        Por: {t.sender_name} ({t.sender_email})
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ==================== SOLAPA 6: PANEL ADMIN ==================== */}
        {activeTab === 'admin' && isAdmin && (
          <div className="space-y-6">
            <section className="bg-slate-900 border border-amber-400/40 rounded-2xl p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <span className="text-xs uppercase font-bold text-amber-400">
                    Administración NexoTech • {ADMIN_EMAIL}
                  </span>
                  <h2 className="text-xl font-bold text-white">
                    Usuarios Registrados y Conectados en Tiempo Real
                  </h2>
                  {lastSyncLabel && (
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Última actualización manual: <strong className="text-emerald-400">{lastSyncLabel}</strong>
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleFullAdminRefresh}
                  disabled={isRefreshingAdmin}
                  className="bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingAdmin ? 'animate-spin' : ''}`} />
                  {isRefreshingAdmin ? 'Actualizando...' : 'Actualizar todo'}
                </button>
              </div>

              {adminToast && (
                <div className="bg-emerald-500/20 border border-emerald-500 text-emerald-200 px-4 py-2.5 rounded-xl text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{adminToast}</span>
                </div>
              )}

              <div className="grid sm:grid-cols-3 gap-3">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <p className="text-xs text-slate-400">Usuarios Conectados Ahora</p>
                  <p className="text-2xl font-black text-emerald-400 mt-1 flex items-center gap-2">
                    <Wifi className="w-5 h-5" /> {onlineUsersList.length}
                  </p>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <p className="text-xs text-slate-400">Total Cuentas Registradas</p>
                  <p className="text-2xl font-black text-sky-400 mt-1 flex items-center gap-2">
                    <Users className="w-5 h-5" /> {allUsers.length}
                  </p>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <p className="text-xs text-slate-400">Técnicos / Admins</p>
                  <p className="text-2xl font-black text-amber-300 mt-1">
                    {techUsersList.length}
                  </p>
                </div>
              </div>

              <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-4 space-y-2.5">
                <h3 className="text-sm font-bold text-emerald-300 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  Usuarios Conectados Ahora ({onlineUsersList.length})
                </h3>
                {onlineUsersList.length === 0 ? (
                  <p className="text-xs text-slate-400">No hay usuarios activos en los últimos 3 minutos.</p>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {onlineUsersList.map((u) => (
                      <div
                        key={`online-${u.email}`}
                        className="bg-slate-900 border border-emerald-500/30 rounded-xl p-3 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-emerald-400">● Conectado</span>
                          <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">
                            {u.role}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-white">{u.name}</p>
                        <p className="text-xs text-sky-300 break-all">{u.email}</p>
                        <p className="text-[11px] text-slate-400">
                          Zona: {u.city || 'No especificada'} {u.phone ? `• Tel: ${u.phone}` : ''}
                        </p>
                        {u.last_seen && (
                          <p className="text-[10px] text-slate-500">
                            Última señal: {new Date(u.last_seen).toLocaleTimeString('es-AR')}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-bold text-white">
                  Todas las Cuentas Registradas ({allUsers.length})
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="text-slate-400 uppercase border-b border-slate-800">
                      <tr>
                        <th className="py-2">Estado</th>
                        <th className="py-2">Nombre</th>
                        <th className="py-2">Correo</th>
                        <th className="py-2">Teléfono</th>
                        <th className="py-2">Rol</th>
                        <th className="py-2">Zona</th>
                        <th className="py-2">Contraseña</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {allUsers.map((u) => {
                        const online = isUserOnline(u);
                        return (
                          <tr key={u.email}>
                            <td className="py-2.5 pr-2 whitespace-nowrap">
                              {online ? (
                                <span className="text-emerald-400 font-bold">● Conectado</span>
                              ) : (
                                <span className="text-slate-500">○ Desconectado</span>
                              )}
                            </td>
                            <td className="py-2.5 pr-2 font-semibold text-white">{u.name}</td>
                            <td className="py-2.5 pr-2 text-sky-300">{u.email}</td>
                            <td className="py-2.5 pr-2 text-slate-300">{u.phone || '—'}</td>
                            <td className="py-2.5 pr-2 uppercase font-bold text-amber-300">{u.role}</td>
                            <td className="py-2.5 pr-2 text-slate-400">{u.city || '—'}</td>
                            <td className="py-2.5 font-mono text-slate-300">{u.password}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <form
                onSubmit={handleAdminResetUserPassword}
                className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-wrap items-end gap-3"
              >
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Restablecer clave de usuario
                  </label>
                  <select
                    value={adminResetTargetEmail}
                    onChange={(e) => setAdminResetTargetEmail(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                  >
                    <option value="">Elegí una cuenta...</option>
                    {allUsers.map((u) => (
                      <option key={`rst-${u.email}`} value={u.email}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1 min-w-[180px]">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Nueva contraseña
                  </label>
                  <input
                    type="text"
                    value={adminResetNewPass}
                    onChange={(e) => setAdminResetNewPass(e.target.value)}
                    placeholder="Nueva clave"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs"
                >
                  Cambiar Clave
                </button>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
