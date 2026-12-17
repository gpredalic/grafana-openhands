var Kf = { exports: {} }, Nl = {};
var xv;
function DS() {
  if (xv) return Nl;
  xv = 1;
  var a = /* @__PURE__ */ Symbol.for("react.transitional.element"), i = /* @__PURE__ */ Symbol.for("react.fragment");
  function r(l, f, d) {
    var h = null;
    if (d !== void 0 && (h = "" + d), f.key !== void 0 && (h = "" + f.key), "key" in f) {
      d = {};
      for (var m in f)
        m !== "key" && (d[m] = f[m]);
    } else d = f;
    return f = d.ref, {
      $$typeof: a,
      type: l,
      key: h,
      ref: f !== void 0 ? f : null,
      props: d
    };
  }
  return Nl.Fragment = i, Nl.jsx = r, Nl.jsxs = r, Nl;
}
var bv;
function VS() {
  return bv || (bv = 1, Kf.exports = DS()), Kf.exports;
}
var u = VS(), Qf = { exports: {} }, de = {};
var wv;
function US() {
  if (wv) return de;
  wv = 1;
  var a = /* @__PURE__ */ Symbol.for("react.transitional.element"), i = /* @__PURE__ */ Symbol.for("react.portal"), r = /* @__PURE__ */ Symbol.for("react.fragment"), l = /* @__PURE__ */ Symbol.for("react.strict_mode"), f = /* @__PURE__ */ Symbol.for("react.profiler"), d = /* @__PURE__ */ Symbol.for("react.consumer"), h = /* @__PURE__ */ Symbol.for("react.context"), m = /* @__PURE__ */ Symbol.for("react.forward_ref"), y = /* @__PURE__ */ Symbol.for("react.suspense"), x = /* @__PURE__ */ Symbol.for("react.memo"), v = /* @__PURE__ */ Symbol.for("react.lazy"), g = /* @__PURE__ */ Symbol.for("react.activity"), w = /* @__PURE__ */ Symbol.for("react.view_transition"), T = Symbol.iterator;
  function A(k) {
    return k === null || typeof k != "object" ? null : (k = T && k[T] || k["@@iterator"], typeof k == "function" ? k : null);
  }
  var N = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, C = Object.assign, V = {};
  function q(k, X, se) {
    this.props = k, this.context = X, this.refs = V, this.updater = se || N;
  }
  q.prototype.isReactComponent = {}, q.prototype.setState = function(k, X) {
    if (typeof k != "object" && typeof k != "function" && k != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, k, X, "setState");
  }, q.prototype.forceUpdate = function(k) {
    this.updater.enqueueForceUpdate(this, k, "forceUpdate");
  };
  function U() {
  }
  U.prototype = q.prototype;
  function H(k, X, se) {
    this.props = k, this.context = X, this.refs = V, this.updater = se || N;
  }
  var Z = H.prototype = new U();
  Z.constructor = H, C(Z, q.prototype), Z.isPureReactComponent = !0;
  var G = Array.isArray;
  function K() {
  }
  var Y = { H: null, A: null, T: null, S: null }, ae = Object.prototype.hasOwnProperty;
  function Q(k, X, se) {
    var le = se.ref;
    return {
      $$typeof: a,
      type: k,
      key: X,
      ref: le !== void 0 ? le : null,
      props: se
    };
  }
  function ce(k, X) {
    return Q(k.type, X, k.props);
  }
  function $(k) {
    return typeof k == "object" && k !== null && k.$$typeof === a;
  }
  function Le(k) {
    var X = { "=": "=0", ":": "=2" };
    return "$" + k.replace(/[=:]/g, function(se) {
      return X[se];
    });
  }
  var me = /\/+/g;
  function Ae(k, X) {
    return typeof k == "object" && k !== null && k.key != null ? Le("" + k.key) : X.toString(36);
  }
  function P(k) {
    switch (k.status) {
      case "fulfilled":
        return k.value;
      case "rejected":
        throw k.reason;
      default:
        switch (typeof k.status == "string" ? k.then(K, K) : (k.status = "pending", k.then(
          function(X) {
            k.status === "pending" && (k.status = "fulfilled", k.value = X);
          },
          function(X) {
            k.status === "pending" && (k.status = "rejected", k.reason = X);
          }
        )), k.status) {
          case "fulfilled":
            return k.value;
          case "rejected":
            throw k.reason;
        }
    }
    throw k;
  }
  function oe(k, X, se, le, Ee) {
    var _e = typeof k;
    (_e === "undefined" || _e === "boolean") && (k = null);
    var Ce = !1;
    if (k === null) Ce = !0;
    else
      switch (_e) {
        case "bigint":
        case "string":
        case "number":
          Ce = !0;
          break;
        case "object":
          switch (k.$$typeof) {
            case a:
            case i:
              Ce = !0;
              break;
            case v:
              return Ce = k._init, oe(
                Ce(k._payload),
                X,
                se,
                le,
                Ee
              );
          }
      }
    if (Ce)
      return Ee = Ee(k), Ce = le === "" ? "." + Ae(k, 0) : le, G(Ee) ? (se = "", Ce != null && (se = Ce.replace(me, "$&/") + "/"), oe(Ee, X, se, "", function(Yn) {
        return Yn;
      })) : Ee != null && ($(Ee) && (Ee = ce(
        Ee,
        se + (Ee.key == null || k && k.key === Ee.key ? "" : ("" + Ee.key).replace(
          me,
          "$&/"
        ) + "/") + Ce
      )), X.push(Ee)), 1;
    Ce = 0;
    var ne = le === "" ? "." : le + ":";
    if (G(k))
      for (var fe = 0; fe < k.length; fe++)
        le = k[fe], _e = ne + Ae(le, fe), Ce += oe(
          le,
          X,
          se,
          _e,
          Ee
        );
    else if (fe = A(k), typeof fe == "function")
      for (k = fe.call(k), fe = 0; !(le = k.next()).done; )
        le = le.value, _e = ne + Ae(le, fe++), Ce += oe(
          le,
          X,
          se,
          _e,
          Ee
        );
    else if (_e === "object") {
      if (typeof k.then == "function")
        return oe(
          P(k),
          X,
          se,
          le,
          Ee
        );
      throw X = String(k), Error(
        "Objects are not valid as a React child (found: " + (X === "[object Object]" ? "object with keys {" + Object.keys(k).join(", ") + "}" : X) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return Ce;
  }
  function I(k, X, se) {
    if (k == null) return k;
    var le = [], Ee = 0;
    return oe(k, le, "", "", function(_e) {
      return X.call(se, _e, Ee++);
    }), le;
  }
  function pe(k) {
    if (k._status === -1) {
      var X = k._result, se = X();
      se.then(
        function(le) {
          (k._status === 0 || k._status === -1) && (k._status = 1, k._result = le, se.status === void 0 && (se.status = "fulfilled", se.value = le));
        },
        function(le) {
          (k._status === 0 || k._status === -1) && (k._status = 2, k._result = le, se.status === void 0 && (se.status = "rejected", se.reason = le));
        }
      ), k._status === -1 && (k._status = 0, k._result = se);
    }
    if (k._status === 1) return k._result.default;
    throw k._result;
  }
  var xe = typeof reportError == "function" ? reportError : function(k) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var X = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof k == "object" && k !== null && typeof k.message == "string" ? String(k.message) : String(k),
        error: k
      });
      if (!window.dispatchEvent(X)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", k);
      return;
    }
    console.error(k);
  };
  function F(k) {
    var X = Y.T, se = {};
    se.types = X !== null ? X.types : null, Y.T = se;
    try {
      var le = k(), Ee = Y.S;
      Ee !== null && Ee(se, le), typeof le == "object" && le !== null && typeof le.then == "function" && le.then(K, xe);
    } catch (_e) {
      xe(_e);
    } finally {
      X !== null && se.types !== null && (X.types = se.types), Y.T = X;
    }
  }
  function ut(k) {
    var X = Y.T;
    if (X !== null) {
      var se = X.types;
      se === null ? X.types = [k] : se.indexOf(k) === -1 && se.push(k);
    } else F(ut.bind(null, k));
  }
  var ra = {
    map: I,
    forEach: function(k, X, se) {
      I(
        k,
        function() {
          X.apply(this, arguments);
        },
        se
      );
    },
    count: function(k) {
      var X = 0;
      return I(k, function() {
        X++;
      }), X;
    },
    toArray: function(k) {
      return I(k, function(X) {
        return X;
      }) || [];
    },
    only: function(k) {
      if (!$(k))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return k;
    }
  };
  return de.Activity = g, de.Children = ra, de.Component = q, de.Fragment = r, de.Profiler = f, de.PureComponent = H, de.StrictMode = l, de.Suspense = y, de.ViewTransition = w, de.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Y, de.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(k) {
      return Y.H.useMemoCache(k);
    }
  }, de.addTransitionType = ut, de.cache = function(k) {
    return function() {
      return k.apply(null, arguments);
    };
  }, de.cacheSignal = function() {
    return null;
  }, de.cloneElement = function(k, X, se) {
    if (k == null)
      throw Error(
        "The argument must be a React element, but you passed " + k + "."
      );
    var le = C({}, k.props), Ee = k.key;
    if (X != null)
      for (_e in X.key !== void 0 && (Ee = "" + X.key), X)
        !ae.call(X, _e) || _e === "key" || _e === "__self" || _e === "__source" || _e === "ref" && X.ref === void 0 || (le[_e] = X[_e]);
    var _e = arguments.length - 2;
    if (_e === 1) le.children = se;
    else if (1 < _e) {
      for (var Ce = Array(_e), ne = 0; ne < _e; ne++)
        Ce[ne] = arguments[ne + 2];
      le.children = Ce;
    }
    return Q(k.type, Ee, le);
  }, de.createContext = function(k) {
    return k = {
      $$typeof: h,
      _currentValue: k,
      _currentValue2: k,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, k.Provider = k, k.Consumer = {
      $$typeof: d,
      _context: k
    }, k;
  }, de.createElement = function(k, X, se) {
    var le, Ee = {}, _e = null;
    if (X != null)
      for (le in X.key !== void 0 && (_e = "" + X.key), X)
        ae.call(X, le) && le !== "key" && le !== "__self" && le !== "__source" && (Ee[le] = X[le]);
    var Ce = arguments.length - 2;
    if (Ce === 1) Ee.children = se;
    else if (1 < Ce) {
      for (var ne = Array(Ce), fe = 0; fe < Ce; fe++)
        ne[fe] = arguments[fe + 2];
      Ee.children = ne;
    }
    if (k && k.defaultProps)
      for (le in Ce = k.defaultProps, Ce)
        Ee[le] === void 0 && (Ee[le] = Ce[le]);
    return Q(k, _e, Ee);
  }, de.createRef = function() {
    return { current: null };
  }, de.forwardRef = function(k) {
    return { $$typeof: m, render: k };
  }, de.isValidElement = $, de.lazy = function(k) {
    return {
      $$typeof: v,
      _payload: { _status: -1, _result: k },
      _init: pe
    };
  }, de.memo = function(k, X) {
    return {
      $$typeof: x,
      type: k,
      compare: X === void 0 ? null : X
    };
  }, de.startTransition = F, de.unstable_useCacheRefresh = function() {
    return Y.H.useCacheRefresh();
  }, de.use = function(k) {
    return Y.H.use(k);
  }, de.useActionState = function(k, X, se) {
    return Y.H.useActionState(k, X, se);
  }, de.useCallback = function(k, X) {
    return Y.H.useCallback(k, X);
  }, de.useContext = function(k) {
    return Y.H.useContext(k);
  }, de.useDebugValue = function() {
  }, de.useDeferredValue = function(k, X) {
    return Y.H.useDeferredValue(k, X);
  }, de.useEffect = function(k, X) {
    return Y.H.useEffect(k, X);
  }, de.useEffectEvent = function(k) {
    return Y.H.useEffectEvent(k);
  }, de.useId = function() {
    return Y.H.useId();
  }, de.useImperativeHandle = function(k, X, se) {
    return Y.H.useImperativeHandle(k, X, se);
  }, de.useInsertionEffect = function(k, X) {
    return Y.H.useInsertionEffect(k, X);
  }, de.useLayoutEffect = function(k, X) {
    return Y.H.useLayoutEffect(k, X);
  }, de.useMemo = function(k, X) {
    return Y.H.useMemo(k, X);
  }, de.useOptimistic = function(k, X) {
    return Y.H.useOptimistic(k, X);
  }, de.useReducer = function(k, X, se) {
    return Y.H.useReducer(k, X, se);
  }, de.useRef = function(k) {
    return Y.H.useRef(k);
  }, de.useState = function(k) {
    return Y.H.useState(k);
  }, de.useSyncExternalStore = function(k, X, se) {
    return Y.H.useSyncExternalStore(
      k,
      X,
      se
    );
  }, de.useTransition = function() {
    return Y.H.useTransition();
  }, de.version = "19.3.1", de;
}
var Sv;
function lh() {
  return Sv || (Sv = 1, Qf.exports = US()), Qf.exports;
}
var O = lh(), Pf = { exports: {} }, kl = {}, Jf = { exports: {} }, Ff = {};
var Tv;
function LS() {
  return Tv || (Tv = 1, (function(a) {
    function i(P, oe) {
      var I = P.length;
      P.push(oe);
      e: for (; 0 < I; ) {
        var pe = I - 1 >>> 1, xe = P[pe];
        if (0 < f(xe, oe))
          P[pe] = oe, P[I] = xe, I = pe;
        else break e;
      }
    }
    function r(P) {
      return P.length === 0 ? null : P[0];
    }
    function l(P) {
      if (P.length === 0) return null;
      var oe = P[0], I = P.pop();
      if (I !== oe) {
        P[0] = I;
        e: for (var pe = 0, xe = P.length, F = xe >>> 1; pe < F; ) {
          var ut = 2 * (pe + 1) - 1, ra = P[ut], k = ut + 1, X = P[k];
          if (0 > f(ra, I))
            k < xe && 0 > f(X, ra) ? (P[pe] = X, P[k] = I, pe = k) : (P[pe] = ra, P[ut] = I, pe = ut);
          else if (k < xe && 0 > f(X, I))
            P[pe] = X, P[k] = I, pe = k;
          else break e;
        }
      }
      return oe;
    }
    function f(P, oe) {
      var I = P.sortIndex - oe.sortIndex;
      return I !== 0 ? I : P.id - oe.id;
    }
    if (a.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var d = performance;
      a.unstable_now = function() {
        return d.now();
      };
    } else {
      var h = Date, m = h.now();
      a.unstable_now = function() {
        return h.now() - m;
      };
    }
    var y = [], x = [], v = 1, g = null, w = 3, T = !1, A = !1, N = !1, C = !1, V = typeof setTimeout == "function" ? setTimeout : null, q = typeof clearTimeout == "function" ? clearTimeout : null, U = typeof setImmediate < "u" ? setImmediate : null;
    function H(P) {
      for (var oe = r(x); oe !== null; ) {
        if (oe.callback === null) l(x);
        else if (oe.startTime <= P)
          l(x), oe.sortIndex = oe.expirationTime, i(y, oe);
        else break;
        oe = r(x);
      }
    }
    function Z(P) {
      if (N = !1, H(P), !A)
        if (r(y) !== null)
          A = !0, G || (G = !0, $());
        else {
          var oe = r(x);
          oe !== null && Ae(Z, oe.startTime - P);
        }
    }
    var G = !1, K = -1, Y = 5, ae = -1;
    function Q() {
      return C ? !0 : !(a.unstable_now() - ae < Y);
    }
    function ce() {
      if (C = !1, G) {
        var P = a.unstable_now();
        ae = P;
        var oe = !0;
        try {
          e: {
            A = !1, N && (N = !1, q(K), K = -1), T = !0;
            var I = w;
            try {
              t: {
                for (H(P), g = r(y); g !== null && !(g.expirationTime > P && Q()); ) {
                  var pe = g.callback;
                  if (typeof pe == "function") {
                    g.callback = null, w = g.priorityLevel;
                    var xe = pe(
                      g.expirationTime <= P
                    );
                    if (P = a.unstable_now(), typeof xe == "function") {
                      g.callback = xe, H(P), oe = !0;
                      break t;
                    }
                    g === r(y) && l(y), H(P);
                  } else l(y);
                  g = r(y);
                }
                if (g !== null) oe = !0;
                else {
                  var F = r(x);
                  F !== null && Ae(
                    Z,
                    F.startTime - P
                  ), oe = !1;
                }
              }
              break e;
            } finally {
              g = null, w = I, T = !1;
            }
            oe = void 0;
          }
        } finally {
          oe ? $() : G = !1;
        }
      }
    }
    var $;
    if (typeof U == "function")
      $ = function() {
        U(ce);
      };
    else if (typeof MessageChannel < "u") {
      var Le = new MessageChannel(), me = Le.port2;
      Le.port1.onmessage = ce, $ = function() {
        me.postMessage(null);
      };
    } else
      $ = function() {
        V(ce, 0);
      };
    function Ae(P, oe) {
      K = V(function() {
        P(a.unstable_now());
      }, oe);
    }
    a.unstable_IdlePriority = 5, a.unstable_ImmediatePriority = 1, a.unstable_LowPriority = 4, a.unstable_NormalPriority = 3, a.unstable_Profiling = null, a.unstable_UserBlockingPriority = 2, a.unstable_cancelCallback = function(P) {
      P.callback = null;
    }, a.unstable_forceFrameRate = function(P) {
      0 > P || 125 < P ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : Y = 0 < P ? Math.floor(1e3 / P) : 5;
    }, a.unstable_getCurrentPriorityLevel = function() {
      return w;
    }, a.unstable_next = function(P) {
      switch (w) {
        case 1:
        case 2:
        case 3:
          var oe = 3;
          break;
        default:
          oe = w;
      }
      var I = w;
      w = oe;
      try {
        return P();
      } finally {
        w = I;
      }
    }, a.unstable_requestPaint = function() {
      C = !0;
    }, a.unstable_runWithPriority = function(P, oe) {
      switch (P) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          P = 3;
      }
      var I = w;
      w = P;
      try {
        return oe();
      } finally {
        w = I;
      }
    }, a.unstable_scheduleCallback = function(P, oe, I) {
      var pe = a.unstable_now();
      switch (typeof I == "object" && I !== null ? (I = I.delay, I = typeof I == "number" && 0 < I ? pe + I : pe) : I = pe, P) {
        case 1:
          var xe = -1;
          break;
        case 2:
          xe = 250;
          break;
        case 5:
          xe = 1073741823;
          break;
        case 4:
          xe = 1e4;
          break;
        default:
          xe = 5e3;
      }
      return xe = I + xe, P = {
        id: v++,
        callback: oe,
        priorityLevel: P,
        startTime: I,
        expirationTime: xe,
        sortIndex: -1
      }, I > pe ? (P.sortIndex = I, i(x, P), r(y) === null && P === r(x) && (N ? (q(K), K = -1) : N = !0, Ae(Z, I - pe))) : (P.sortIndex = xe, i(y, P), A || T || (A = !0, G || (G = !0, $()))), P;
    }, a.unstable_shouldYield = Q, a.unstable_wrapCallback = function(P) {
      var oe = w;
      return function() {
        var I = w;
        w = oe;
        try {
          return P.apply(this, arguments);
        } finally {
          w = I;
        }
      };
    };
  })(Ff)), Ff;
}
var jv;
function BS() {
  return jv || (jv = 1, Jf.exports = LS()), Jf.exports;
}
var Wf = { exports: {} }, yt = {};
var Nv;
function HS() {
  if (Nv) return yt;
  Nv = 1;
  var a = lh();
  function i(v) {
    var g = "https://react.dev/errors/" + v;
    if (1 < arguments.length) {
      g += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var w = 2; w < arguments.length; w++)
        g += "&args[]=" + encodeURIComponent(arguments[w]);
    }
    return "Minified React error #" + v + "; visit " + g + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function r() {
  }
  var l = {
    d: {
      f: r,
      r: function() {
        throw Error(i(522));
      },
      D: r,
      C: r,
      L: r,
      m: r,
      X: r,
      S: r,
      M: r
    },
    p: 0,
    findDOMNode: null
  }, f = /* @__PURE__ */ Symbol.for("react.portal"), d = /* @__PURE__ */ Symbol.for("react.recoverable"), h = /* @__PURE__ */ Symbol.for("react.optimistic_key");
  function m(v, g, w) {
    var T = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: f,
      key: T == null ? null : T === h ? h : "" + T,
      children: v,
      containerInfo: g,
      implementation: w
    };
  }
  var y = a.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function x(v, g) {
    if (v === "font") return "";
    if (typeof g == "string")
      return g === "use-credentials" ? g : "";
  }
  return yt.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = l, yt.browser = function(v) {
    return { $$typeof: d, _reason: v };
  }, yt.createPortal = function(v, g) {
    var w = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!g || g.nodeType !== 1 && g.nodeType !== 9 && g.nodeType !== 11)
      throw Error(i(299));
    return m(v, g, null, w);
  }, yt.flushSync = function(v) {
    var g = y.T, w = l.p;
    try {
      if (y.T = null, l.p = 2, v) return v();
    } finally {
      y.T = g, l.p = w, l.d.f();
    }
  }, yt.preconnect = function(v, g) {
    typeof v == "string" && (g ? (g = g.crossOrigin, g = typeof g == "string" ? g === "use-credentials" ? g : "" : void 0) : g = null, l.d.C(v, g));
  }, yt.prefetchDNS = function(v) {
    typeof v == "string" && l.d.D(v);
  }, yt.preinit = function(v, g) {
    if (typeof v == "string" && g && typeof g.as == "string") {
      var w = g.as, T = x(w, g.crossOrigin), A = typeof g.integrity == "string" ? g.integrity : void 0, N = typeof g.fetchPriority == "string" ? g.fetchPriority : void 0;
      w === "style" ? l.d.S(
        v,
        typeof g.precedence == "string" ? g.precedence : void 0,
        {
          crossOrigin: T,
          integrity: A,
          fetchPriority: N
        }
      ) : w === "script" && l.d.X(v, {
        crossOrigin: T,
        integrity: A,
        fetchPriority: N,
        nonce: typeof g.nonce == "string" ? g.nonce : void 0
      });
    }
  }, yt.preinitModule = function(v, g) {
    if (typeof v == "string")
      if (typeof g == "object" && g !== null) {
        if (g.as == null || g.as === "script") {
          var w = x(
            g.as,
            g.crossOrigin
          );
          l.d.M(v, {
            crossOrigin: w,
            integrity: typeof g.integrity == "string" ? g.integrity : void 0,
            nonce: typeof g.nonce == "string" ? g.nonce : void 0,
            fetchPriority: typeof g.fetchPriority == "string" ? g.fetchPriority : void 0
          });
        }
      } else g == null && l.d.M(v);
  }, yt.preload = function(v, g) {
    if (typeof v == "string" && typeof g == "object" && g !== null && typeof g.as == "string") {
      var w = g.as, T = x(w, g.crossOrigin);
      l.d.L(v, w, {
        crossOrigin: T,
        integrity: typeof g.integrity == "string" ? g.integrity : void 0,
        nonce: typeof g.nonce == "string" ? g.nonce : void 0,
        type: typeof g.type == "string" ? g.type : void 0,
        fetchPriority: typeof g.fetchPriority == "string" ? g.fetchPriority : void 0,
        referrerPolicy: typeof g.referrerPolicy == "string" ? g.referrerPolicy : void 0,
        imageSrcSet: typeof g.imageSrcSet == "string" ? g.imageSrcSet : void 0,
        imageSizes: typeof g.imageSizes == "string" ? g.imageSizes : void 0,
        media: typeof g.media == "string" ? g.media : void 0
      });
    }
  }, yt.preloadModule = function(v, g) {
    if (typeof v == "string")
      if (g) {
        var w = x(g.as, g.crossOrigin);
        l.d.m(v, {
          as: typeof g.as == "string" && g.as !== "script" ? g.as : void 0,
          crossOrigin: w,
          integrity: typeof g.integrity == "string" ? g.integrity : void 0,
          nonce: typeof g.nonce == "string" ? g.nonce : void 0,
          fetchPriority: typeof g.fetchPriority == "string" ? g.fetchPriority : void 0
        });
      } else l.d.m(v);
  }, yt.requestFormReset = function(v) {
    l.d.r(v);
  }, yt.unstable_batchedUpdates = function(v, g) {
    return v(g);
  }, yt.useFormState = function(v, g, w) {
    return y.H.useFormState(v, g, w);
  }, yt.useFormStatus = function() {
    return y.H.useHostTransitionStatus();
  }, yt.version = "19.3.1", yt;
}
var kv;
function qS() {
  if (kv) return Wf.exports;
  kv = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (i) {
        console.error(i);
      }
  }
  return a(), Wf.exports = HS(), Wf.exports;
}
var Av;
function YS() {
  if (Av) return kl;
  Av = 1;
  var a = BS(), i = lh(), r = qS();
  function l(e) {
    var t = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var n = 2; n < arguments.length; n++)
        t += "&args[]=" + encodeURIComponent(arguments[n]);
    }
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function f(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function d(e) {
    for (var t = e, n = t; n && !n.alternate; )
      t = n, (t.flags & 4098) !== 0 && (e = t.return), n = t.return;
    for (; t.return; ) t = t.return;
    return t.tag === 3 ? e : null;
  }
  function h(e) {
    if (e.tag === 13) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function m(e) {
    if (e.tag === 31) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function y(e) {
    if (d(e) !== e)
      throw Error(l(188));
  }
  function x(e) {
    var t = e.alternate;
    if (!t) {
      if (t = d(e), t === null) throw Error(l(188));
      return t !== e ? null : e;
    }
    for (var n = e, s = t; ; ) {
      var o = n.return;
      if (o === null) break;
      var c = o.alternate;
      if (c === null) {
        if (s = o.return, s !== null) {
          n = s;
          continue;
        }
        break;
      }
      if (o.child === c.child) {
        for (c = o.child; c; ) {
          if (c === n) return y(o), e;
          if (c === s) return y(o), t;
          c = c.sibling;
        }
        throw Error(l(188));
      }
      if (n.return !== s.return) n = o, s = c;
      else {
        for (var p = !1, b = o.child; b; ) {
          if (b === n) {
            p = !0, n = o, s = c;
            break;
          }
          if (b === s) {
            p = !0, s = o, n = c;
            break;
          }
          b = b.sibling;
        }
        if (!p) {
          for (b = c.child; b; ) {
            if (b === n) {
              p = !0, n = c, s = o;
              break;
            }
            if (b === s) {
              p = !0, s = c, n = o;
              break;
            }
            b = b.sibling;
          }
          if (!p) throw Error(l(189));
        }
      }
      if (n.alternate !== s) throw Error(l(190));
    }
    if (n.tag !== 3) throw Error(l(188));
    return n.stateNode.current === n ? e : t;
  }
  function v(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e;
    for (e = e.child; e !== null; ) {
      if (t = v(e), t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  function g(e, t, n, s, o, c) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, s, o, c) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && g(
        e.child,
        t,
        n,
        s,
        o,
        c
      ))
        return !0;
      e = e.sibling;
    }
    return !1;
  }
  function w(e) {
    for (e = e.return; e !== null; ) {
      if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
      e = e.return;
    }
    return null;
  }
  function T(e) {
    var t = !1;
    for (e = e.return; e !== null && (e.tag === 4 && (t = !0), !(e.tag === 3 || e.tag === 5 || e.tag === 27)); )
      e = e.return;
    return t;
  }
  function A(e) {
    var t = [null, null], n = w(e);
    return n === null || N(
      t,
      e,
      n.child,
      { foundSelf: !1 }
    ), t;
  }
  function N(e, t, n, s) {
    for (; n !== null; ) {
      if (n === t) s.foundSelf = !0;
      else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
        if (s.foundSelf) return e[1] = n, !0;
        e[0] = n;
      } else if ((n.tag !== 22 || n.memoizedState === null) && N(
        e,
        t,
        n.child,
        s
      ))
        return !0;
      n = n.sibling;
    }
    return !1;
  }
  function C(e) {
    switch (e.tag) {
      case 5:
      case 27:
      case 6:
        return e.stateNode;
      case 3:
        return e.stateNode.containerInfo;
      default:
        throw Error(l(559));
    }
  }
  var V = null, q = null;
  function U(e, t, n) {
    return e === n ? !0 : e === t ? (V = e, !0) : !1;
  }
  function H(e, t, n) {
    return e === n ? (q = e, !1) : e === t ? (q !== null && (V = e), !0) : !1;
  }
  function Z(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function G(e, t, n) {
    for (var s = 0, o = e; o; o = n(o)) s++;
    o = 0;
    for (var c = t; c; c = n(c)) o++;
    for (; 0 < s - o; ) e = n(e), s--;
    for (; 0 < o - s; ) t = n(t), o--;
    for (; s--; ) {
      if (e === t || t !== null && e === t.alternate)
        return e;
      e = n(e), t = n(t);
    }
    return null;
  }
  var K = Object.assign, Y = /* @__PURE__ */ Symbol.for("react.element"), ae = /* @__PURE__ */ Symbol.for("react.transitional.element"), Q = /* @__PURE__ */ Symbol.for("react.portal"), ce = /* @__PURE__ */ Symbol.for("react.fragment"), $ = /* @__PURE__ */ Symbol.for("react.strict_mode"), Le = /* @__PURE__ */ Symbol.for("react.profiler"), me = /* @__PURE__ */ Symbol.for("react.consumer"), Ae = /* @__PURE__ */ Symbol.for("react.context"), P = /* @__PURE__ */ Symbol.for("react.forward_ref"), oe = /* @__PURE__ */ Symbol.for("react.suspense"), I = /* @__PURE__ */ Symbol.for("react.suspense_list"), pe = /* @__PURE__ */ Symbol.for("react.memo"), xe = /* @__PURE__ */ Symbol.for("react.lazy"), F = /* @__PURE__ */ Symbol.for("react.activity"), ut = /* @__PURE__ */ Symbol.for("react.legacy_hidden"), ra = /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel"), k = /* @__PURE__ */ Symbol.for("react.view_transition"), X = /* @__PURE__ */ Symbol.for("react.recoverable"), se = Symbol.iterator;
  function le(e) {
    return e === null || typeof e != "object" ? null : (e = se && e[se] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var Ee = /* @__PURE__ */ Symbol.for("react.client.reference");
  function _e(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === Ee ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case ce:
        return "Fragment";
      case Le:
        return "Profiler";
      case $:
        return "StrictMode";
      case oe:
        return "Suspense";
      case I:
        return "SuspenseList";
      case F:
        return "Activity";
      case k:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case Q:
          return "Portal";
        case Ae:
          return e.displayName || "Context";
        case me:
          return (e._context.displayName || "Context") + ".Consumer";
        case P:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case pe:
          return t = e.displayName || null, t !== null ? t : _e(e.type) || "Memo";
        case xe:
          t = e._payload, e = e._init;
          try {
            return _e(e(t));
          } catch {
          }
      }
    return null;
  }
  var Ce = Array.isArray, ne = i.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, fe = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Yn = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, fc = [], Si = -1;
  function Tn(e) {
    return { current: e };
  }
  function ft(e) {
    0 > Si || (e.current = fc[Si], fc[Si] = null, Si--);
  }
  function qe(e, t) {
    Si++, fc[Si] = e.current, e.current = t;
  }
  var jn = Tn(null), Cs = Tn(null), oa = Tn(null), Fl = Tn(null);
  function Wl(e, t) {
    switch (qe(oa, t), qe(Cs, e), qe(jn, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? Eg(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = Eg(t), e = _g(t, e);
        else
          switch (e) {
            case "svg":
              e = 1;
              break;
            case "math":
              e = 2;
              break;
            default:
              e = 0;
          }
    }
    ft(jn), qe(jn, e);
  }
  function Ti() {
    ft(jn), ft(Cs), ft(oa);
  }
  function dc(e) {
    var t = e.memoizedState;
    t !== null && (us._currentValue = t.memoizedState, qe(Fl, e)), t = jn.current;
    var n = _g(t, e.type);
    t !== n && (qe(Cs, e), qe(jn, n));
  }
  function Il(e) {
    Cs.current === e && (ft(jn), ft(Cs)), Fl.current === e && (ft(Fl), us._currentValue = Yn);
  }
  var hc, Ph;
  function ca(e) {
    if (hc === void 0)
      try {
        throw Error();
      } catch (n) {
        var t = n.stack.trim().match(/\n( *(at )?)/);
        hc = t && t[1] || "", Ph = -1 < n.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < n.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + hc + e + Ph;
  }
  var mc = !1;
  function pc(e, t) {
    if (!e || mc) return "";
    mc = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var s = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var B = function() {
                throw Error();
              };
              if (Object.defineProperty(B.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(B, []);
                } catch (J) {
                  var E = J;
                }
                Reflect.construct(e, [], B);
              } else {
                try {
                  B.call();
                } catch (J) {
                  E = J;
                }
                B = !1;
                try {
                  var R = Object.getOwnPropertyDescriptor(
                    e.prototype,
                    "props"
                  );
                  Object.defineProperty(e.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), B = !0, new e();
                } finally {
                  B && (R !== void 0 ? Object.defineProperty(e.prototype, "props", R) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (J) {
                E = J;
              }
              (B = e()) && typeof B.catch == "function" && B.catch(function() {
              });
            }
          } catch (J) {
            if (J && E && typeof J.stack == "string")
              return [J.stack, E.stack];
          }
          return [null, null];
        }
      };
      s.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var o = Object.getOwnPropertyDescriptor(
        s.DetermineComponentFrameRoot,
        "name"
      );
      o && o.configurable && Object.defineProperty(
        s.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var c = s.DetermineComponentFrameRoot(), p = c[0], b = c[1];
      if (p && b) {
        var S = p.split(`
`), M = b.split(`
`);
        for (o = s = 0; s < S.length && !S[s].includes("DetermineComponentFrameRoot"); )
          s++;
        for (; o < M.length && !M[o].includes(
          "DetermineComponentFrameRoot"
        ); )
          o++;
        if (s === S.length || o === M.length)
          for (s = S.length - 1, o = M.length - 1; 1 <= s && 0 <= o && S[s] !== M[o]; )
            o--;
        for (; 1 <= s && 0 <= o; s--, o--)
          if (S[s] !== M[o]) {
            if (s !== 1 || o !== 1)
              do
                if (s--, o--, 0 > o || S[s] !== M[o]) {
                  var D = `
` + S[s].replace(" at new ", " at ");
                  return e.displayName && D.includes("<anonymous>") && (D = D.replace("<anonymous>", e.displayName)), D;
                }
              while (1 <= s && 0 <= o);
            break;
          }
      }
    } finally {
      mc = !1, Error.prepareStackTrace = n;
    }
    return (n = e ? e.displayName || e.name : "") ? ca(n) : "";
  }
  function Bb(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return ca(e.type);
      case 16:
        return ca("Lazy");
      case 13:
        return e.child !== t && t !== null ? ca("Suspense Fallback") : ca("Suspense");
      case 19:
        return ca("SuspenseList");
      case 0:
      case 15:
        return pc(e.type, !1);
      case 11:
        return pc(e.type.render, !1);
      case 1:
        return pc(e.type, !0);
      case 31:
        return ca("Activity");
      case 30:
        return ca("ViewTransition");
      default:
        return "";
    }
  }
  function Jh(e) {
    try {
      var t = "", n = null;
      do
        t += Bb(e, n), n = e, e = e.return;
      while (e);
      return t;
    } catch (s) {
      return `
Error generating stack: ` + s.message + `
` + s.stack;
    }
  }
  var gc = Object.prototype.hasOwnProperty, vc = a.unstable_scheduleCallback, yc = a.unstable_cancelCallback, Hb = a.unstable_shouldYield, qb = a.unstable_requestPaint, Rt = a.unstable_now, Yb = a.unstable_getCurrentPriorityLevel, Fh = a.unstable_ImmediatePriority, Wh = a.unstable_UserBlockingPriority, er = a.unstable_NormalPriority, Gb = a.unstable_LowPriority, Ih = a.unstable_IdlePriority, Xb = a.log, $b = a.unstable_setDisableYieldValue, zs = null, Dt = null;
  function ua(e) {
    if (typeof Xb == "function" && $b(e), Dt && typeof Dt.setStrictMode == "function")
      try {
        Dt.setStrictMode(zs, e);
      } catch {
      }
  }
  var Vt = Math.clz32 ? Math.clz32 : Qb, Zb = Math.log, Kb = Math.LN2;
  function Qb(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (Zb(e) / Kb | 0) | 0;
  }
  var tr = 256, nr = 262144, ar = 4194304;
  function Ga(e) {
    var t = e & 42;
    if (t !== 0) return t;
    switch (e & -e) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return e & -e;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return e & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return e;
    }
  }
  function ir(e, t, n) {
    var s = e.pendingLanes;
    if (s === 0) return 0;
    var o = 0, c = e.suspendedLanes, p = e.pingedLanes;
    e = e.warmLanes;
    var b = s & 134217727;
    return b !== 0 ? (s = b & ~c, s !== 0 ? o = Ga(s) : (p &= b, p !== 0 ? o = Ga(p) : n || (n = b & ~e, n !== 0 && (o = Ga(n))))) : (b = s & ~c, b !== 0 ? o = Ga(b) : p !== 0 ? o = Ga(p) : n || (n = s & ~e, n !== 0 && (o = Ga(n)))), o === 0 ? 0 : t !== 0 && t !== o && (t & c) === 0 && (c = o & -o, n = t & -t, c >= n || c === 32 && (n & 4194048) !== 0) ? t : o;
  }
  function Os(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function em(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var n = e.entangledLanes;
    if (n !== 0)
      for (e = e.entanglements, n &= t; 0 < n; ) {
        var s = 31 - Vt(n), o = 1 << s;
        t |= e[s], n &= ~o;
      }
    return t;
  }
  function Pb(e, t) {
    switch (e) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return t + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function tm() {
    var e = ar;
    return ar <<= 1, (ar & 62914560) === 0 && (ar = 4194304), e;
  }
  function xc(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function Rs(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function Jb(e, t, n, s, o, c) {
    var p = e.pendingLanes;
    e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
    var b = e.entanglements, S = e.expirationTimes, M = e.hiddenUpdates;
    for (n = p & ~n; 0 < n; ) {
      var D = 31 - Vt(n), B = 1 << D;
      b[D] = 0, S[D] = -1;
      var E = M[D];
      if (E !== null)
        for (M[D] = null, D = 0; D < E.length; D++) {
          var R = E[D];
          R !== null && (R.lane &= -536870913);
        }
      n &= ~B;
    }
    s !== 0 && nm(e, s, 0), c !== 0 && o === 0 && e.tag !== 0 && (e.suspendedLanes |= c & ~(p & ~t));
  }
  function nm(e, t, n) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var s = 31 - Vt(t);
    e.entangledLanes |= t, e.entanglements[s] = e.entanglements[s] | 1073741824 | n & 261930;
  }
  function am(e, t) {
    var n = e.entangledLanes |= t;
    for (e = e.entanglements; n; ) {
      var s = 31 - Vt(n), o = 1 << s;
      o & t | e[s] & t && (e[s] |= t), n &= ~o;
    }
  }
  function im(e, t) {
    var n = t & -t;
    return n = (n & 42) !== 0 ? 1 : bc(n), (n & (e.suspendedLanes | t)) !== 0 ? 0 : n;
  }
  function bc(e) {
    switch (e) {
      case 2:
        e = 1;
        break;
      case 8:
        e = 4;
        break;
      case 32:
        e = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        e = 128;
        break;
      case 268435456:
        e = 134217728;
        break;
      default:
        e = 0;
    }
    return e;
  }
  function wc(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function sm() {
    var e = fe.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : dv(e.type));
  }
  function lm(e, t) {
    var n = fe.p;
    try {
      return fe.p = e, t();
    } finally {
      fe.p = n;
    }
  }
  var Gn = Math.random().toString(36).slice(2), dt = "__reactFiber$" + Gn, At = "__reactProps$" + Gn, ji = "__reactContainer$" + Gn, rm = "__reactEvents$" + Gn, Fb = "__reactListeners$" + Gn, Wb = "__reactHandles$" + Gn, om = "__reactResources$" + Gn, Ds = "__reactMarker$" + Gn, sr = "__reactLoad$" + Gn;
  function lr(e) {
    delete e[dt], delete e[At], delete e[Fb], delete e[Wb];
  }
  function Xa(e) {
    var t;
    if (t = e[dt]) return t;
    for (var n = e.parentNode; n; ) {
      if (t = n[ji] || n[dt]) {
        if (n = t.alternate, t.child !== null || n !== null && n.child !== null)
          for (e = Zg(e); e !== null; ) {
            if (n = e[dt]) return n;
            e = Zg(e);
          }
        return t;
      }
      e = n, n = e.parentNode;
    }
    return null;
  }
  function Ni(e) {
    if (e = e[dt] || e[ji]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function Vs(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(l(33));
  }
  function ki(e) {
    var t = e[om];
    return t || (t = e[om] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function st(e) {
    e[Ds] = !0;
  }
  function cm(e) {
    e[sr] = void 0;
  }
  var um = /* @__PURE__ */ new Set(), fm = {};
  function $a(e, t) {
    Ai(e, t), Ai(e + "Capture", t);
  }
  function Ai(e, t) {
    for (fm[e] = t, e = 0; e < t.length; e++)
      um.add(t[e]);
  }
  var Ib = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), dm = {}, hm = {};
  function ew(e) {
    return gc.call(hm, e) ? !0 : gc.call(dm, e) ? !1 : Ib.test(e) ? hm[e] = !0 : (dm[e] = !0, !1);
  }
  var Me = !1;
  function mm() {
    var e = Me;
    return Me = !1, e;
  }
  function rr(e, t, n) {
    if (ew(t))
      if (n === null) e.removeAttribute(t);
      else {
        switch (typeof n) {
          case "undefined":
          case "function":
          case "symbol":
            e.removeAttribute(t);
            return;
          case "boolean":
            var s = t.toLowerCase().slice(0, 5);
            if (s !== "data-" && s !== "aria-") {
              e.removeAttribute(t);
              return;
            }
        }
        e.setAttribute(t, n);
      }
  }
  function or(e, t, n) {
    if (n === null) e.removeAttribute(t);
    else {
      switch (typeof n) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(t);
          return;
      }
      e.setAttribute(t, n);
    }
  }
  function Xn(e, t, n, s) {
    if (s === null) e.removeAttribute(n);
    else {
      switch (typeof s) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(n);
          return;
      }
      e.setAttributeNS(t, n, s);
    }
  }
  function Ut(e) {
    switch (typeof e) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return e;
      case "object":
        return e;
      default:
        return "";
    }
  }
  function pm(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function tw(e, t, n) {
    var s = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof s < "u" && typeof s.get == "function" && typeof s.set == "function") {
      var o = s.get, c = s.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return o.call(this);
        },
        set: function(p) {
          n = "" + p, c.call(this, p);
        }
      }), Object.defineProperty(e, t, {
        enumerable: s.enumerable
      }), {
        getValue: function() {
          return n;
        },
        setValue: function(p) {
          n = "" + p;
        },
        stopTracking: function() {
          e._valueTracker = null, delete e[t];
        }
      };
    }
  }
  function Sc(e) {
    if (!e._valueTracker) {
      var t = pm(e) ? "checked" : "value";
      e._valueTracker = tw(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function gm(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var n = t.getValue(), s = "";
    return e && (s = pm(e) ? e.checked ? "true" : "false" : e.value), e = s, e !== n ? (t.setValue(e), !0) : !1;
  }
  var nw = /[\n"\\]/g;
  function Kt(e) {
    return e.replace(
      nw,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function Tc(e, t, n, s, o, c, p, b) {
    e.name = "", p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" ? e.type = p : e.removeAttribute("type"), t != null ? p === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + Ut(t)) : e.value !== "" + Ut(t) && (e.value = "" + Ut(t)) : p !== "submit" && p !== "reset" || e.removeAttribute("value"), t != null ? p === "number" && e.value == t ? jc(e, Ut(e.value)) : jc(e, Ut(t)) : n != null ? jc(e, Ut(n)) : s != null && e.removeAttribute("value"), o == null && c != null && (e.defaultChecked = !!c), o != null && (e.checked = o && typeof o != "function" && typeof o != "symbol"), b != null && typeof b != "function" && typeof b != "symbol" && typeof b != "boolean" ? e.name = "" + Ut(b) : e.removeAttribute("name");
  }
  function vm(e, t, n, s, o, c, p, b) {
    if (c != null && typeof c != "function" && typeof c != "symbol" && typeof c != "boolean" && (e.type = c), t != null || n != null) {
      if (!(c !== "submit" && c !== "reset" || t != null)) {
        Sc(e);
        return;
      }
      n = n != null ? "" + Ut(n) : "", t = t != null ? "" + Ut(t) : n, b || t === e.value || (e.value = t), e.defaultValue = t;
    }
    s = s ?? o, s = typeof s != "function" && typeof s != "symbol" && !!s, e.checked = b ? e.checked : !!s, e.defaultChecked = !!s, p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" && (e.name = p), Sc(e);
  }
  function jc(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function Ei(e, t, n, s) {
    if (e = e.options, t) {
      t = {};
      for (var o = 0; o < n.length; o++)
        t["$" + n[o]] = !0;
      for (n = 0; n < e.length; n++)
        o = t.hasOwnProperty("$" + e[n].value), e[n].selected !== o && (e[n].selected = o), o && s && (e[n].defaultSelected = !0);
    } else {
      for (n = "" + Ut(n), t = null, o = 0; o < e.length; o++) {
        if (e[o].value === n) {
          e[o].selected = !0, s && (e[o].defaultSelected = !0);
          return;
        }
        t !== null || e[o].disabled || (t = e[o]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function ym(e, t, n) {
    if (t != null && (t = "" + Ut(t), t !== e.value && (e.value = t), n == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = n != null ? "" + Ut(n) : "";
  }
  function xm(e, t, n, s) {
    if (t == null) {
      if (s != null) {
        if (n != null) throw Error(l(92));
        if (Ce(s)) {
          if (1 < s.length) throw Error(l(93));
          s = s[0];
        }
        n = s;
      }
      n == null && (n = ""), t = n;
    }
    n = Ut(t), e.defaultValue = n, s = e.textContent, s === n && s !== "" && s !== null && (e.value = s), Sc(e);
  }
  function _i(e, t) {
    if (t) {
      var n = e.firstChild;
      if (n && n === e.lastChild && n.nodeType === 3) {
        n.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var aw = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function bm(e, t, n) {
    var s = t.indexOf("--") === 0;
    n == null || typeof n == "boolean" || n === "" ? s ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : s ? e.setProperty(t, n) : typeof n != "number" || n === 0 || aw.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
  }
  function wm(e, t, n) {
    if (t != null && typeof t != "object")
      throw Error(l(62));
    if (e = e.style, n != null) {
      for (var s in n)
        !n.hasOwnProperty(s) || t != null && t.hasOwnProperty(s) || (s.indexOf("--") === 0 ? e.setProperty(s, "") : s === "float" ? e.cssFloat = "" : e[s] = "", Me = !0);
      for (var o in t)
        s = t[o], t.hasOwnProperty(o) && n[o] !== s && (bm(e, o, s), Me = !0);
    } else
      for (var c in t)
        t.hasOwnProperty(c) && bm(e, c, t[c]);
  }
  function Nc(e) {
    if (e.indexOf("-") === -1) return !1;
    switch (e) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return !1;
      default:
        return !0;
    }
  }
  var iw = /* @__PURE__ */ new Map([
    ["acceptCharset", "accept-charset"],
    ["htmlFor", "for"],
    ["httpEquiv", "http-equiv"],
    ["crossOrigin", "crossorigin"],
    ["accentHeight", "accent-height"],
    ["alignmentBaseline", "alignment-baseline"],
    ["arabicForm", "arabic-form"],
    ["baselineShift", "baseline-shift"],
    ["capHeight", "cap-height"],
    ["clipPath", "clip-path"],
    ["clipRule", "clip-rule"],
    ["colorInterpolation", "color-interpolation"],
    ["colorInterpolationFilters", "color-interpolation-filters"],
    ["colorProfile", "color-profile"],
    ["colorRendering", "color-rendering"],
    ["dominantBaseline", "dominant-baseline"],
    ["enableBackground", "enable-background"],
    ["fillOpacity", "fill-opacity"],
    ["fillRule", "fill-rule"],
    ["floodColor", "flood-color"],
    ["floodOpacity", "flood-opacity"],
    ["fontFamily", "font-family"],
    ["fontSize", "font-size"],
    ["fontSizeAdjust", "font-size-adjust"],
    ["fontStretch", "font-stretch"],
    ["fontStyle", "font-style"],
    ["fontVariant", "font-variant"],
    ["fontWeight", "font-weight"],
    ["glyphName", "glyph-name"],
    ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
    ["glyphOrientationVertical", "glyph-orientation-vertical"],
    ["horizAdvX", "horiz-adv-x"],
    ["horizOriginX", "horiz-origin-x"],
    ["imageRendering", "image-rendering"],
    ["letterSpacing", "letter-spacing"],
    ["lightingColor", "lighting-color"],
    ["markerEnd", "marker-end"],
    ["markerMid", "marker-mid"],
    ["markerStart", "marker-start"],
    ["maskType", "mask-type"],
    ["overlinePosition", "overline-position"],
    ["overlineThickness", "overline-thickness"],
    ["paintOrder", "paint-order"],
    ["panose-1", "panose-1"],
    ["pointerEvents", "pointer-events"],
    ["renderingIntent", "rendering-intent"],
    ["shapeRendering", "shape-rendering"],
    ["stopColor", "stop-color"],
    ["stopOpacity", "stop-opacity"],
    ["strikethroughPosition", "strikethrough-position"],
    ["strikethroughThickness", "strikethrough-thickness"],
    ["strokeDasharray", "stroke-dasharray"],
    ["strokeDashoffset", "stroke-dashoffset"],
    ["strokeLinecap", "stroke-linecap"],
    ["strokeLinejoin", "stroke-linejoin"],
    ["strokeMiterlimit", "stroke-miterlimit"],
    ["strokeOpacity", "stroke-opacity"],
    ["strokeWidth", "stroke-width"],
    ["textAnchor", "text-anchor"],
    ["textDecoration", "text-decoration"],
    ["textRendering", "text-rendering"],
    ["transformOrigin", "transform-origin"],
    ["underlinePosition", "underline-position"],
    ["underlineThickness", "underline-thickness"],
    ["unicodeBidi", "unicode-bidi"],
    ["unicodeRange", "unicode-range"],
    ["unitsPerEm", "units-per-em"],
    ["vAlphabetic", "v-alphabetic"],
    ["vHanging", "v-hanging"],
    ["vIdeographic", "v-ideographic"],
    ["vMathematical", "v-mathematical"],
    ["vectorEffect", "vector-effect"],
    ["vertAdvY", "vert-adv-y"],
    ["vertOriginX", "vert-origin-x"],
    ["vertOriginY", "vert-origin-y"],
    ["wordSpacing", "word-spacing"],
    ["writingMode", "writing-mode"],
    ["xmlnsXlink", "xmlns:xlink"],
    ["xHeight", "x-height"]
  ]), sw = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function cr(e) {
    return sw.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function Nn() {
  }
  var kc = null;
  function Ac(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var Mi = null, Ci = null;
  function Sm(e) {
    var t = Ni(e);
    if (t && (e = t.stateNode)) {
      var n = e[At] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (Tc(
            e,
            n.value,
            n.defaultValue,
            n.defaultValue,
            n.checked,
            n.defaultChecked,
            n.type,
            n.name
          ), t = n.name, n.type === "radio" && t != null) {
            for (n = e; n.parentNode; ) n = n.parentNode;
            for (n = n.querySelectorAll(
              'input[name="' + Kt(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < n.length; t++) {
              var s = n[t];
              if (s !== e && s.form === e.form) {
                var o = s[At] || null;
                if (!o) throw Error(l(90));
                Tc(
                  s,
                  o.value,
                  o.defaultValue,
                  o.defaultValue,
                  o.checked,
                  o.defaultChecked,
                  o.type,
                  o.name
                );
              }
            }
            for (t = 0; t < n.length; t++)
              s = n[t], s.form === e.form && gm(s);
          }
          break e;
        case "textarea":
          ym(e, n.value, n.defaultValue);
          break e;
        case "select":
          t = n.value, t != null && Ei(e, !!n.multiple, t, !1);
      }
    }
  }
  var Ec = !1;
  function Tm(e, t, n) {
    if (Ec) return e(t, n);
    Ec = !0;
    try {
      var s = e(t);
      return s;
    } finally {
      if (Ec = !1, (Mi !== null || Ci !== null) && (co(), Mi && (t = Mi, e = Ci, Ci = Mi = null, Sm(t), e)))
        for (t = 0; t < e.length; t++) Sm(e[t]);
    }
  }
  function Us(e, t) {
    var n = e.stateNode;
    if (n === null) return null;
    var s = n[At] || null;
    if (s === null) return null;
    n = s[t];
    e: switch (t) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (s = !s.disabled) || (e = e.type, s = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !s;
        break e;
      default:
        e = !1;
    }
    if (e) return null;
    if (n && typeof n != "function")
      throw Error(
        l(231, t, typeof n)
      );
    return n;
  }
  var $n = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), _c = !1;
  if ($n)
    try {
      var Ls = {};
      Object.defineProperty(Ls, "passive", {
        get: function() {
          _c = !0;
        }
      }), window.addEventListener("test", Ls, Ls), window.removeEventListener("test", Ls, Ls);
    } catch {
      _c = !1;
    }
  var fa = null, Mc = null, ur = null;
  function jm() {
    if (ur) return ur;
    var e, t = Mc, n = t.length, s, o = "value" in fa ? fa.value : fa.textContent, c = o.length;
    for (e = 0; e < n && t[e] === o[e]; e++) ;
    var p = n - e;
    for (s = 1; s <= p && t[n - s] === o[c - s]; s++) ;
    return ur = o.slice(e, 1 < s ? 1 - s : void 0);
  }
  function fr(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function dr() {
    return !0;
  }
  function Nm() {
    return !1;
  }
  function bt(e) {
    function t(n, s, o, c, p) {
      this._reactName = n, this._targetInst = o, this.type = s, this.nativeEvent = c, this.target = p, this.currentTarget = null;
      for (var b in e)
        e.hasOwnProperty(b) && (n = e[b], this[b] = n ? n(c) : c[b]);
      return this.isDefaultPrevented = (c.defaultPrevented != null ? c.defaultPrevented : c.returnValue === !1) ? dr : Nm, this.isPropagationStopped = Nm, this;
    }
    return K(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var n = this.nativeEvent;
        n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = dr);
      },
      stopPropagation: function() {
        var n = this.nativeEvent;
        n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = dr);
      },
      persist: function() {
      },
      isPersistent: dr
    }), t;
  }
  var da = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, hr = bt(da), Bs = K({}, da, { view: 0, detail: 0 }), lw = bt(Bs), Cc, zc, Hs, mr = K({}, Bs, {
    screenX: 0,
    screenY: 0,
    clientX: 0,
    clientY: 0,
    pageX: 0,
    pageY: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    getModifierState: Rc,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== Hs && (Hs && e.type === "mousemove" ? (Cc = e.screenX - Hs.screenX, zc = e.screenY - Hs.screenY) : zc = Cc = 0, Hs = e), Cc);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : zc;
    }
  }), km = bt(mr), rw = K({}, mr, { dataTransfer: 0 }), ow = bt(rw), cw = K({}, Bs, { relatedTarget: 0 }), Oc = bt(cw), uw = K({}, da, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), fw = bt(uw), dw = K({}, da, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), hw = bt(dw), mw = K({}, da, { data: 0 }), Am = bt(mw), pw = {
    Esc: "Escape",
    Spacebar: " ",
    Left: "ArrowLeft",
    Up: "ArrowUp",
    Right: "ArrowRight",
    Down: "ArrowDown",
    Del: "Delete",
    Win: "OS",
    Menu: "ContextMenu",
    Apps: "ContextMenu",
    Scroll: "ScrollLock",
    MozPrintableKey: "Unidentified"
  }, gw = {
    8: "Backspace",
    9: "Tab",
    12: "Clear",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    45: "Insert",
    46: "Delete",
    112: "F1",
    113: "F2",
    114: "F3",
    115: "F4",
    116: "F5",
    117: "F6",
    118: "F7",
    119: "F8",
    120: "F9",
    121: "F10",
    122: "F11",
    123: "F12",
    144: "NumLock",
    145: "ScrollLock",
    224: "Meta"
  }, vw = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function yw(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = vw[e]) ? !!t[e] : !1;
  }
  function Rc() {
    return yw;
  }
  var xw = K({}, Bs, {
    key: function(e) {
      if (e.key) {
        var t = pw[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = fr(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? gw[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: Rc,
    charCode: function(e) {
      return e.type === "keypress" ? fr(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? fr(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), bw = bt(xw), ww = K({}, mr, {
    pointerId: 0,
    width: 0,
    height: 0,
    pressure: 0,
    tangentialPressure: 0,
    tiltX: 0,
    tiltY: 0,
    twist: 0,
    pointerType: 0,
    isPrimary: 0
  }), Em = bt(ww), Sw = K({}, da, { submitter: 0 }), Tw = bt(Sw), jw = K({}, Bs, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: Rc
  }), Nw = bt(jw), kw = K({}, da, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), Aw = bt(kw), Ew = K({}, mr, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), _w = bt(Ew), Mw = K({}, da, {
    newState: 0,
    oldState: 0,
    source: 0
  }), Cw = bt(Mw), zw = [9, 13, 27, 32], Dc = $n && "CompositionEvent" in window, qs = null;
  $n && "documentMode" in document && (qs = document.documentMode);
  var Ow = $n && "TextEvent" in window && !qs, _m = $n && (!Dc || qs && 8 < qs && 11 >= qs), Mm = " ", Cm = !1;
  function zm(e, t) {
    switch (e) {
      case "keyup":
        return zw.indexOf(t.keyCode) !== -1;
      case "keydown":
        return t.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function Om(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var zi = !1;
  function Rw(e, t) {
    switch (e) {
      case "compositionend":
        return Om(t);
      case "keypress":
        return t.which !== 32 ? null : (Cm = !0, Mm);
      case "textInput":
        return e = t.data, e === Mm && Cm ? null : e;
      default:
        return null;
    }
  }
  function Dw(e, t) {
    if (zi)
      return e === "compositionend" || !Dc && zm(e, t) ? (e = jm(), ur = Mc = fa = null, zi = !1, e) : null;
    switch (e) {
      case "paste":
        return null;
      case "keypress":
        if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
          if (t.char && 1 < t.char.length)
            return t.char;
          if (t.which) return String.fromCharCode(t.which);
        }
        return null;
      case "compositionend":
        return _m && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var Vw = {
    color: !0,
    date: !0,
    datetime: !0,
    "datetime-local": !0,
    email: !0,
    month: !0,
    number: !0,
    password: !0,
    range: !0,
    search: !0,
    tel: !0,
    text: !0,
    time: !0,
    url: !0,
    week: !0
  };
  function Rm(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!Vw[e.type] : t === "textarea";
  }
  function Dm(e, t, n, s) {
    Mi ? Ci ? Ci.push(s) : Ci = [s] : Mi = s, t = go(t, "onChange"), 0 < t.length && (n = new hr(
      "onChange",
      "change",
      null,
      n,
      s
    ), e.push({ event: n, listeners: t }));
  }
  var Ys = null, Gs = null;
  function Uw(e) {
    Sg(e, 0);
  }
  function pr(e) {
    var t = Vs(e);
    if (gm(t)) return e;
  }
  function Vm(e, t) {
    if (e === "change") return t;
  }
  var Um = !1;
  if ($n) {
    var Vc;
    if ($n) {
      var Uc = "oninput" in document;
      if (!Uc) {
        var Lm = document.createElement("div");
        Lm.setAttribute("oninput", "return;"), Uc = typeof Lm.oninput == "function";
      }
      Vc = Uc;
    } else Vc = !1;
    Um = Vc && (!document.documentMode || 9 < document.documentMode);
  }
  function Bm() {
    Ys && (Ys.detachEvent("onpropertychange", Hm), Gs = Ys = null);
  }
  function Hm(e) {
    if (e.propertyName === "value" && pr(Gs)) {
      var t = [];
      Dm(
        t,
        Gs,
        e,
        Ac(e)
      ), Tm(Uw, t);
    }
  }
  function Lw(e, t, n) {
    e === "focusin" ? (Bm(), Ys = t, Gs = n, Ys.attachEvent("onpropertychange", Hm)) : e === "focusout" && Bm();
  }
  function Bw(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return pr(Gs);
  }
  function Hw(e, t) {
    if (e === "click") return pr(t);
  }
  function qw(e, t) {
    if (e === "input" || e === "change")
      return pr(t);
  }
  function Yw(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var Lt = typeof Object.is == "function" ? Object.is : Yw;
  function Xs(e, t) {
    if (Lt(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var n = Object.keys(e), s = Object.keys(t);
    if (n.length !== s.length) return !1;
    for (s = 0; s < n.length; s++) {
      var o = n[s];
      if (!gc.call(t, o) || !Lt(e[o], t[o]))
        return !1;
    }
    return !0;
  }
  function Lc(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function qm(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function Ym(e, t) {
    var n = qm(e);
    e = 0;
    for (var s; n; ) {
      if (n.nodeType === 3) {
        if (s = e + n.textContent.length, e <= t && s >= t)
          return { node: n, offset: t - e };
        e = s;
      }
      e: {
        for (; n; ) {
          if (n.nextSibling) {
            n = n.nextSibling;
            break e;
          }
          n = n.parentNode;
        }
        n = void 0;
      }
      n = qm(n);
    }
  }
  function Gm(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Gm(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function Xm(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = Lc(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) e = t.contentWindow;
      else break;
      t = Lc(e.document);
    }
    return t;
  }
  function Bc(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var Gw = $n && "documentMode" in document && 11 >= document.documentMode, Oi = null, Hc = null, $s = null, qc = !1;
  function $m(e, t, n) {
    var s = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    qc || Oi == null || Oi !== Lc(s) || (s = Oi, "selectionStart" in s && Bc(s) ? s = { start: s.selectionStart, end: s.selectionEnd } : (s = (s.ownerDocument && s.ownerDocument.defaultView || window).getSelection(), s = {
      anchorNode: s.anchorNode,
      anchorOffset: s.anchorOffset,
      focusNode: s.focusNode,
      focusOffset: s.focusOffset
    }), $s && Xs($s, s) || ($s = s, s = go(Hc, "onSelect"), 0 < s.length && (t = new hr(
      "onSelect",
      "select",
      null,
      t,
      n
    ), e.push({ event: t, listeners: s }), t.target = Oi)));
  }
  function Za(e, t) {
    var n = {};
    return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
  }
  var Ri = {
    animationend: Za("Animation", "AnimationEnd"),
    animationiteration: Za("Animation", "AnimationIteration"),
    animationstart: Za("Animation", "AnimationStart"),
    transitionrun: Za("Transition", "TransitionRun"),
    transitionstart: Za("Transition", "TransitionStart"),
    transitioncancel: Za("Transition", "TransitionCancel"),
    transitionend: Za("Transition", "TransitionEnd")
  }, Yc = {}, Zm = {};
  $n && (Zm = document.createElement("div").style, "AnimationEvent" in window || (delete Ri.animationend.animation, delete Ri.animationiteration.animation, delete Ri.animationstart.animation), "TransitionEvent" in window || delete Ri.transitionend.transition);
  function Ka(e) {
    if (Yc[e]) return Yc[e];
    if (!Ri[e]) return e;
    var t = Ri[e], n;
    for (n in t)
      if (t.hasOwnProperty(n) && n in Zm)
        return Yc[e] = t[n];
    return e;
  }
  var Km = Ka("animationend"), Qm = Ka("animationiteration"), Pm = Ka("animationstart"), Xw = Ka("transitionrun"), $w = Ka("transitionstart"), Zw = Ka("transitioncancel"), Jm = Ka("transitionend"), Fm = /* @__PURE__ */ new Map(), Gc = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  Gc.push("scrollEnd");
  function rn(e, t) {
    Fm.set(e, t), $a(t, [e]);
  }
  var Kw = 0;
  function Zn(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = fn.identifierPrefix;
    var n = Kw++;
    return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
  }
  function Wm(e) {
    if (e == null || typeof e == "string")
      return e;
    var t = null, n = es;
    if (n !== null)
      for (var s = 0; s < n.length; s++) {
        var o = e[n[s]];
        if (o != null) {
          if (o === "none") return "none";
          t = t == null ? o : t + (" " + o);
        }
      }
    return t ?? e.default;
  }
  function Kn(e, t) {
    return e = Wm(e), t = Wm(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var gr = typeof reportError == "function" ? reportError : function(e) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var t = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof e == "object" && e !== null && typeof e.message == "string" ? String(e.message) : String(e),
        error: e
      });
      if (!window.dispatchEvent(t)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", e);
      return;
    }
    console.error(e);
  }, Qt = [], Di = 0, Xc = 0;
  function vr() {
    for (var e = Di, t = Xc = Di = 0; t < e; ) {
      var n = Qt[t];
      Qt[t++] = null;
      var s = Qt[t];
      Qt[t++] = null;
      var o = Qt[t];
      Qt[t++] = null;
      var c = Qt[t];
      if (Qt[t++] = null, s !== null && o !== null) {
        var p = s.pending;
        p === null ? o.next = o : (o.next = p.next, p.next = o), s.pending = o;
      }
      c !== 0 && Im(n, o, c);
    }
  }
  function yr(e, t, n, s) {
    Qt[Di++] = e, Qt[Di++] = t, Qt[Di++] = n, Qt[Di++] = s, Xc |= s, e.lanes |= s, e = e.alternate, e !== null && (e.lanes |= s);
  }
  function $c(e, t, n, s) {
    return yr(e, t, n, s), xr(e);
  }
  function Qa(e, t) {
    return yr(e, null, null, t), xr(e);
  }
  function Im(e, t, n) {
    e.lanes |= n;
    var s = e.alternate;
    s !== null && (s.lanes |= n);
    for (var o = !1, c = e.return; c !== null; )
      c.childLanes |= n, s = c.alternate, s !== null && (s.childLanes |= n), c.tag === 22 && (e = c.stateNode, e === null || e._visibility & 1 || (o = !0)), e = c, c = c.return;
    return e.tag === 3 ? (c = e.stateNode, o && t !== null && (o = 31 - Vt(n), e = c.hiddenUpdates, s = e[o], s === null ? e[o] = [t] : s.push(t), t.lane = n | 536870912), c) : null;
  }
  function xr(e) {
    if (50 < hl)
      throw hl = 0, oo = null, Error(l(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var Vi = {};
  function Qw(e, t, n, s) {
    this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = s, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Et(e, t, n, s) {
    return new Qw(e, t, n, s);
  }
  function Zc(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function Qn(e, t) {
    var n = e.alternate;
    return n === null ? (n = Et(
      e.tag,
      t,
      e.key,
      e.mode
    ), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 1206910976, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
  }
  function ep(e, t) {
    e.flags &= 1206910978;
    var n = e.alternate;
    return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function br(e, t, n, s, o, c) {
    var p = 0;
    if (s = e, typeof s == "function") Zc(s) && (p = 1);
    else if (typeof s == "string")
      p = SS(
        e,
        n,
        jn.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (s) {
        case F:
          return e = Et(31, n, t, o), e.elementType = F, e.lanes = c, e;
        case ce:
          return Pa(n.children, o, c, t);
        case $:
          p = 8, o |= 24;
          break;
        case Le:
          return e = Et(12, n, t, o | 2), e.elementType = Le, e.lanes = c, e;
        case oe:
          return e = Et(13, n, t, o), e.elementType = oe, e.lanes = c, e;
        case I:
          return e = Et(19, n, t, o), e.elementType = I, e.lanes = c, e;
        case ut:
        case k:
          return e = o | 32, e = Et(30, n, t, e), e.elementType = k, e.lanes = c, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof s == "object" && s !== null)
            switch (s.$$typeof) {
              case Ae:
                p = 10;
                break e;
              case me:
                p = 9;
                break e;
              case P:
                p = 11;
                break e;
              case pe:
                p = 14;
                break e;
              case xe:
                p = 16, s = null;
                break e;
            }
          p = 29, n = Error(
            l(130, e === null ? "null" : typeof e, "")
          ), s = null;
      }
    return t = Et(p, n, t, o), t.elementType = e, t.type = s, t.lanes = c, t;
  }
  function Pa(e, t, n, s) {
    return e = Et(7, e, s, t), e.lanes = n, e;
  }
  function Kc(e, t, n) {
    return e = Et(6, e, null, t), e.lanes = n, e;
  }
  function tp(e) {
    var t = Et(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function Qc(e, t, n) {
    return t = Et(
      4,
      e.children !== null ? e.children : [],
      e.key,
      t
    ), t.lanes = n, t.stateNode = {
      containerInfo: e.containerInfo,
      pendingChildren: null,
      implementation: e.implementation
    }, t;
  }
  var np = /* @__PURE__ */ new WeakMap();
  function Pt(e, t) {
    if (typeof e == "object" && e !== null) {
      var n = np.get(e);
      return n !== void 0 ? n : (t = {
        value: e,
        source: t,
        stack: Jh(t)
      }, np.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: Jh(t)
    };
  }
  var Ui = [], Li = 0, wr = null, Zs = 0, Jt = [], Ft = 0, ha = null, kn = 1, An = "";
  function Pn(e, t) {
    Ui[Li++] = Zs, Ui[Li++] = wr, wr = e, Zs = t;
  }
  function ap(e, t, n) {
    Jt[Ft++] = kn, Jt[Ft++] = An, Jt[Ft++] = ha, ha = e;
    var s = kn;
    e = An;
    var o = 32 - Vt(s) - 1;
    s &= ~(1 << o), n += 1;
    var c = 32 - Vt(t) + o;
    if (30 < c) {
      var p = o - o % 5;
      c = (s & (1 << p) - 1).toString(32), s >>= p, o -= p, kn = 1 << 32 - Vt(t) + o | n << o | s, An = c + e;
    } else
      kn = 1 << c | n << o | s, An = e;
  }
  function Sr(e) {
    e.return !== null && (Pn(e, 1), ap(e, 1, 0));
  }
  function Pc(e) {
    for (; e === wr; )
      wr = Ui[--Li], Ui[Li] = null, Zs = Ui[--Li], Ui[Li] = null;
    for (; e === ha; )
      ha = Jt[--Ft], Jt[Ft] = null, An = Jt[--Ft], Jt[Ft] = null, kn = Jt[--Ft], Jt[Ft] = null;
  }
  function ip(e, t) {
    Jt[Ft++] = kn, Jt[Ft++] = An, Jt[Ft++] = ha, kn = t.id, An = t.overflow, ha = e;
  }
  var lt = null, Ye = null, be = !1, ma = null, Wt = !1, Jc = Error(l(519));
  function pa(e) {
    var t = Error(
      l(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw Ks(Pt(t, e)), Jc;
  }
  function sp(e) {
    var t = e.stateNode, n = e.type, s = e.memoizedProps;
    switch (t[dt] = e, t[At] = s, n) {
      case "dialog":
        Se("cancel", t), Se("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        Se("load", t);
        break;
      case "video":
      case "audio":
        for (n = 0; n < pl.length; n++)
          Se(pl[n], t);
        break;
      case "source":
        Se("error", t);
        break;
      case "img":
      case "image":
      case "link":
        Se("error", t), Se("load", t);
        break;
      case "details":
        Se("toggle", t);
        break;
      case "input":
        Se("invalid", t), vm(
          t,
          s.value,
          s.defaultValue,
          s.checked,
          s.defaultChecked,
          s.type,
          s.name,
          !0
        );
        break;
      case "select":
        Se("invalid", t);
        break;
      case "textarea":
        Se("invalid", t), xm(t, s.value, s.defaultValue, s.children);
    }
    n = s.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || s.suppressHydrationWarning === !0 || kg(t.textContent, n) ? (s.popover != null && (Se("beforetoggle", t), Se("toggle", t)), s.onScroll != null && Se("scroll", t), s.onScrollEnd != null && Se("scrollend", t), s.onClick != null && (t.onclick = Nn), t = !0) : t = !1, t || pa(e, !0);
  }
  function Tr(e) {
    for (lt = e.return; lt; )
      switch (lt.tag) {
        case 5:
        case 31:
        case 13:
          Wt = !1;
          return;
        case 27:
        case 3:
          Wt = !0;
          return;
        default:
          lt = lt.return;
      }
  }
  function Bi(e) {
    if (e !== lt) return !1;
    if (!be) return Tr(e), be = !0, !1;
    var t = e.tag, n;
    if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = !(n !== "form" && n !== "button") || Af(e.type, e.memoizedProps)), n = !n), n && Ye && pa(e), Tr(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(l(317));
      Ye = $g(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(l(317));
      Ye = $g(e);
    } else
      t === 27 ? (t = Ye, Ca(e.type) ? (e = Vf, Vf = null, Ye = e) : Ye = t) : Ye = lt ? en(e.stateNode.nextSibling) : null;
    return !0;
  }
  function Ja() {
    Ye = lt = null, be = !1;
  }
  function Fc() {
    var e = ma;
    return e !== null && (Ct === null ? Ct = e : Ct.push.apply(
      Ct,
      e
    ), ma = null), e;
  }
  function Ks(e) {
    ma === null ? ma = [e] : ma.push(e);
  }
  var Wc = Tn(null), Fa = null, Jn = null;
  function ga(e, t, n) {
    qe(Wc, t._currentValue), t._currentValue = n;
  }
  function Fn(e) {
    e._currentValue = Wc.current, ft(Wc);
  }
  function jr(e, t, n) {
    for (; e !== null; ) {
      var s = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, s !== null && (s.childLanes |= t)) : s !== null && (s.childLanes & t) !== t && (s.childLanes |= t), e === n) break;
      e = e.return;
    }
  }
  function Ic(e, t, n, s) {
    var o = e.child;
    for (o !== null && (o.return = e); o !== null; ) {
      var c = o.dependencies;
      if (c !== null) {
        var p = o.child;
        c = c.firstContext;
        e: for (; c !== null; ) {
          var b = c;
          c = o;
          for (var S = 0; S < t.length; S++)
            if (b.context === t[S]) {
              c.lanes |= n, b = c.alternate, b !== null && (b.lanes |= n), jr(
                c.return,
                n,
                e
              ), s || (p = null);
              break e;
            }
          c = b.next;
        }
      } else if (o.tag === 18) {
        if (p = o.return, p === null) throw Error(l(341));
        p.lanes |= n, c = p.alternate, c !== null && (c.lanes |= n), jr(p, n, e), p = null;
      } else
        o.tag === 13 && o.memoizedState !== null && o.memoizedState.dehydrated === null ? (o.lanes |= n, p = o.alternate, p !== null && (p.lanes |= n), jr(
          o.return,
          n,
          e
        ), p = o.child, p = p !== null ? p.sibling : null) : p = o.child;
      if (p !== null) p.return = o;
      else
        for (p = o; p !== null; ) {
          if (p === e) {
            p = null;
            break;
          }
          if (o = p.sibling, o !== null) {
            o.return = p.return, p = o;
            break;
          }
          p = p.return;
        }
      o = p;
    }
  }
  function Wa(e, t, n, s) {
    e = null;
    for (var o = t, c = !1; o !== null; ) {
      if (!c) {
        if ((o.flags & 524288) !== 0) c = !0;
        else if ((o.flags & 262144) !== 0) break;
      }
      if (o.tag === 10) {
        var p = o.alternate;
        if (p === null) throw Error(l(387));
        if (p = p.memoizedProps, p !== null) {
          var b = o.type;
          Lt(o.pendingProps.value, p.value) || (e !== null ? e.push(b) : e = [b]);
        }
      } else if (o === Fl.current) {
        if (p = o.alternate, p === null) throw Error(l(387));
        p.memoizedState.memoizedState !== o.memoizedState.memoizedState && (e !== null ? e.push(us) : e = [us]);
      }
      o = o.return;
    }
    return e !== null && Ic(
      t,
      e,
      n,
      s
    ), t.flags |= 262144, e !== null;
  }
  function Nr(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!Lt(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function Ia(e) {
    Fa = e, Jn = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function ht(e) {
    return lp(Fa, e);
  }
  function kr(e, t) {
    return Fa === null && Ia(e), lp(e, t);
  }
  function lp(e, t) {
    var n = t._currentValue;
    if (t = { context: t, memoizedValue: n, next: null }, Jn === null) {
      if (e === null) throw Error(l(308));
      Jn = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else Jn = Jn.next = t;
    return n;
  }
  var Pw = typeof AbortController < "u" ? AbortController : function() {
    var e = [], t = this.signal = {
      aborted: !1,
      addEventListener: function(n, s) {
        e.push(s);
      }
    };
    this.abort = function() {
      t.aborted = !0, e.forEach(function(n) {
        return n();
      });
    };
  }, Jw = a.unstable_scheduleCallback, Fw = a.unstable_NormalPriority, Fe = {
    $$typeof: Ae,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function eu() {
    return {
      controller: new Pw(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function Qs(e) {
    e.refCount--, e.refCount === 0 && Jw(Fw, function() {
      e.controller.abort();
    });
  }
  function rp(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var n = e.transitionTypes;
      for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var s = t[e];
        n.indexOf(s) === -1 && n.push(s);
      }
    }
  }
  var Ps = null;
  function Ww(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var Js = null, tu = 0, ei = 0, Hi = null;
  function Iw(e, t) {
    if (Js === null) {
      var n = Js = [];
      tu = 0, ei = yf(), Hi = {
        status: "pending",
        value: void 0,
        then: function(s) {
          n.push(s);
        }
      };
    }
    return tu++, t.then(op, op), t;
  }
  function op() {
    if (--tu === 0 && (Ps = null, Js !== null)) {
      Hi !== null && (Hi.status = "fulfilled");
      var e = Js;
      Js = null, ei = 0, Hi = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function e2(e, t) {
    var n = [], s = {
      status: "pending",
      value: null,
      reason: null,
      then: function(o) {
        n.push(o);
      }
    };
    return e.then(
      function() {
        s.status = "fulfilled", s.value = t;
        for (var o = 0; o < n.length; o++) (0, n[o])(t);
      },
      function(o) {
        for (s.status = "rejected", s.reason = o, o = 0; o < n.length; o++)
          (0, n[o])(void 0);
      }
    ), s;
  }
  var cp = ne.S;
  ne.S = function(e, t) {
    if (tg = Rt(), typeof t == "object" && t !== null && typeof t.then == "function" && Iw(e, t), Ps !== null)
      for (var n = is; n !== null; )
        rp(n, Ps), n = n.next;
    if (n = e.types, n !== null) {
      for (var s = is; s !== null; )
        rp(s, n), s = s.next;
      if (ei !== 0) {
        s = Ps, s === null && (s = Ps = []);
        for (var o = 0; o < n.length; o++) {
          var c = n[o];
          s.indexOf(c) === -1 && s.push(c);
        }
      }
    }
    cp !== null && cp(e, t);
  };
  var ti = Tn(null);
  function nu() {
    var e = ti.current;
    return e !== null ? e : Be.pooledCache;
  }
  function Ar(e, t) {
    t === null ? qe(ti, ti.current) : qe(ti, t.pool);
  }
  function up() {
    var e = nu();
    return e === null ? null : { parent: Fe._currentValue, pool: e };
  }
  var qi = Error(l(460)), au = Error(l(474)), Er = Error(l(542)), _r = { then: function() {
  } };
  function fp(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function dp(e, t, n) {
    switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(Nn, Nn), t = n), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, mp(e), e === void 0 && !("reason" in t) ? Error(l(600)) : e;
      default:
        if (typeof t.status == "string") t.then(Nn, Nn);
        else {
          if (e = Be, e !== null && 100 < e.shellSuspendCounter)
            throw Error(l(482));
          e = t, e.status = "pending", e.then(
            function(s) {
              if (t.status === "pending") {
                var o = t;
                o.status = "fulfilled", o.value = s;
              }
            },
            function(s) {
              if (t.status === "pending") {
                var o = t;
                o.status = "rejected", o.reason = s;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, mp(e), e;
        }
        throw ai = t, qi;
    }
  }
  function ni(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (n) {
      throw n !== null && typeof n == "object" && typeof n.then == "function" ? (ai = n, qi) : n;
    }
  }
  var ai = null;
  function hp() {
    if (ai === null) throw Error(l(459));
    var e = ai;
    return ai = null, e;
  }
  function mp(e) {
    if (e === qi || e === Er)
      throw Error(l(483));
  }
  var Yi = null, Fs = 0;
  function Mr(e) {
    var t = Fs;
    return Fs += 1, Yi === null && (Yi = []), dp(Yi, e, t);
  }
  function va(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function Cr(e, t) {
    throw t.$$typeof === Y ? Error(l(525)) : (e = Object.prototype.toString.call(t), Error(
      l(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function pp(e) {
    function t(_, j) {
      if (e) {
        var z = _.deletions;
        z === null ? (_.deletions = [j], _.flags |= 16) : z.push(j);
      }
    }
    function n(_, j) {
      if (!e) return null;
      for (; j !== null; )
        t(_, j), j = j.sibling;
      return null;
    }
    function s(_) {
      for (var j = /* @__PURE__ */ new Map(); _ !== null; )
        _.key === null ? j.set(_.index, _) : j.set(_.key, _), _ = _.sibling;
      return j;
    }
    function o(_, j) {
      return _ = Qn(_, j), _.index = 0, _.sibling = null, _;
    }
    function c(_, j, z) {
      return _.index = z, e ? (z = _.alternate, z !== null ? (z = z.index, z < j ? (_.flags |= 2, j) : z) : (_.flags |= 134217730, j)) : (_.flags |= 1048576, j);
    }
    function p(_) {
      return e && _.alternate === null && (_.flags |= 134217730), _;
    }
    function b(_, j, z, L) {
      return j === null || j.tag !== 6 ? (j = Kc(z, _.mode, L), j.return = _, j) : (j = o(j, z), j.return = _, j);
    }
    function S(_, j, z, L) {
      var W = z.type;
      return W === ce ? (_ = D(
        _,
        j,
        z.props.children,
        L,
        z.key
      ), va(_, z), _) : j !== null && (j.elementType === W || typeof W == "object" && W !== null && W.$$typeof === xe && ni(W) === j.type) ? (j = o(j, z.props), va(j, z), j.return = _, j) : (j = br(
        z.type,
        z.key,
        z.props,
        null,
        _.mode,
        L
      ), va(j, z), j.return = _, j);
    }
    function M(_, j, z, L) {
      return j === null || j.tag !== 4 || j.stateNode.containerInfo !== z.containerInfo || j.stateNode.implementation !== z.implementation ? (j = Qc(z, _.mode, L), j.return = _, j) : (j = o(j, z.children || []), j.return = _, j);
    }
    function D(_, j, z, L, W) {
      return j === null || j.tag !== 7 ? (j = Pa(
        z,
        _.mode,
        L,
        W
      ), j.return = _, j) : (j = o(j, z), j.return = _, j);
    }
    function B(_, j, z) {
      if (typeof j == "string" && j !== "" || typeof j == "number" || typeof j == "bigint")
        return j = Kc(
          "" + j,
          _.mode,
          z
        ), j.return = _, j;
      if (typeof j == "object" && j !== null) {
        switch (j.$$typeof) {
          case ae:
            return z = br(
              j.type,
              j.key,
              j.props,
              null,
              _.mode,
              z
            ), va(z, j), z.return = _, z;
          case Q:
            return j = Qc(
              j,
              _.mode,
              z
            ), j.return = _, j;
          case xe:
            return j = ni(j), B(_, j, z);
        }
        if (Ce(j) || le(j))
          return j = Pa(
            j,
            _.mode,
            z,
            null
          ), j.return = _, j;
        if (typeof j.then == "function")
          return B(_, Mr(j), z);
        if (j.$$typeof === Ae)
          return B(
            _,
            kr(_, j),
            z
          );
        Cr(_, j);
      }
      return null;
    }
    function E(_, j, z, L) {
      var W = j !== null ? j.key : null;
      if (typeof z == "string" && z !== "" || typeof z == "number" || typeof z == "bigint")
        return W !== null ? null : b(_, j, "" + z, L);
      if (typeof z == "object" && z !== null) {
        switch (z.$$typeof) {
          case ae:
            return z.key === W ? S(_, j, z, L) : null;
          case Q:
            return z.key === W ? M(_, j, z, L) : null;
          case xe:
            return z = ni(z), E(_, j, z, L);
        }
        if (Ce(z) || le(z))
          return W !== null ? null : D(_, j, z, L, null);
        if (typeof z.then == "function")
          return E(
            _,
            j,
            Mr(z),
            L
          );
        if (z.$$typeof === Ae)
          return E(
            _,
            j,
            kr(_, z),
            L
          );
        Cr(_, z);
      }
      return null;
    }
    function R(_, j, z, L, W) {
      if (typeof L == "string" && L !== "" || typeof L == "number" || typeof L == "bigint")
        return _ = _.get(z) || null, b(j, _, "" + L, W);
      if (typeof L == "object" && L !== null) {
        switch (L.$$typeof) {
          case ae:
            return _ = _.get(
              L.key === null ? z : L.key
            ) || null, S(j, _, L, W);
          case Q:
            return _ = _.get(
              L.key === null ? z : L.key
            ) || null, M(j, _, L, W);
          case xe:
            return L = ni(L), R(
              _,
              j,
              z,
              L,
              W
            );
        }
        if (Ce(L) || le(L))
          return _ = _.get(z) || null, D(j, _, L, W, null);
        if (typeof L.then == "function")
          return R(
            _,
            j,
            z,
            Mr(L),
            W
          );
        if (L.$$typeof === Ae)
          return R(
            _,
            j,
            z,
            kr(j, L),
            W
          );
        Cr(j, L);
      }
      return null;
    }
    function J(_, j, z, L) {
      for (var W = null, je = null, ie = j, ue = j = 0, et = null; ie !== null && ue < z.length; ue++) {
        ie.index > ue ? (et = ie, ie = null) : et = ie.sibling;
        var Ne = E(
          _,
          ie,
          z[ue],
          L
        );
        if (Ne === null) {
          ie === null && (ie = et);
          break;
        }
        e && ie && Ne.alternate === null && t(_, ie), j = c(Ne, j, ue), je === null ? W = Ne : je.sibling = Ne, je = Ne, ie = et;
      }
      if (ue === z.length)
        return n(_, ie), be && Pn(_, ue), W;
      if (ie === null) {
        for (; ue < z.length; ue++)
          ie = B(_, z[ue], L), ie !== null && (j = c(
            ie,
            j,
            ue
          ), je === null ? W = ie : je.sibling = ie, je = ie);
        return be && Pn(_, ue), W;
      }
      for (ie = s(ie); ue < z.length; ue++)
        et = R(
          ie,
          _,
          ue,
          z[ue],
          L
        ), et !== null && (e && (Ne = et.alternate, Ne !== null && ie.delete(Ne.key === null ? ue : Ne.key)), j = c(
          et,
          j,
          ue
        ), je === null ? W = et : je.sibling = et, je = et);
      return e && ie.forEach(function(Va) {
        return t(_, Va);
      }), be && Pn(_, ue), W;
    }
    function ee(_, j, z, L) {
      if (z == null) throw Error(l(151));
      for (var W = null, je = null, ie = j, ue = j = 0, et = null, Ne = z.next(); ie !== null && !Ne.done; ue++, Ne = z.next()) {
        ie.index > ue ? (et = ie, ie = null) : et = ie.sibling;
        var Va = E(_, ie, Ne.value, L);
        if (Va === null) {
          ie === null && (ie = et);
          break;
        }
        e && ie && Va.alternate === null && t(_, ie), j = c(Va, j, ue), je === null ? W = Va : je.sibling = Va, je = Va, ie = et;
      }
      if (Ne.done)
        return n(_, ie), be && Pn(_, ue), W;
      if (ie === null) {
        for (; !Ne.done; ue++, Ne = z.next())
          Ne = B(_, Ne.value, L), Ne !== null && (j = c(Ne, j, ue), je === null ? W = Ne : je.sibling = Ne, je = Ne);
        return be && Pn(_, ue), W;
      }
      for (ie = s(ie); !Ne.done; ue++, Ne = z.next())
        Ne = R(ie, _, ue, Ne.value, L), Ne !== null && (e && (et = Ne.alternate, et !== null && ie.delete(
          et.key === null ? ue : et.key
        )), j = c(Ne, j, ue), je === null ? W = Ne : je.sibling = Ne, je = Ne);
      return e && ie.forEach(function(RS) {
        return t(_, RS);
      }), be && Pn(_, ue), W;
    }
    function ye(_, j, z, L) {
      if (typeof z == "object" && z !== null && z.type === ce && z.key === null && z.props.ref === void 0 && (z = z.props.children), typeof z == "object" && z !== null) {
        switch (z.$$typeof) {
          case ae:
            e: {
              for (var W = z.key; j !== null; ) {
                if (j.key === W) {
                  if (W = z.type, W === ce) {
                    if (j.tag === 7) {
                      n(
                        _,
                        j.sibling
                      ), L = o(
                        j,
                        z.props.children
                      ), va(L, z), L.return = _, _ = L;
                      break e;
                    }
                  } else if (j.elementType === W || typeof W == "object" && W !== null && W.$$typeof === xe && ni(W) === j.type) {
                    n(
                      _,
                      j.sibling
                    ), L = o(j, z.props), va(L, z), L.return = _, _ = L;
                    break e;
                  }
                  n(_, j);
                  break;
                } else t(_, j);
                j = j.sibling;
              }
              z.type === ce ? (L = Pa(
                z.props.children,
                _.mode,
                L,
                z.key
              ), va(L, z), L.return = _, _ = L) : (L = br(
                z.type,
                z.key,
                z.props,
                null,
                _.mode,
                L
              ), va(L, z), L.return = _, _ = L);
            }
            return p(_);
          case Q:
            e: {
              for (W = z.key; j !== null; ) {
                if (j.key === W)
                  if (j.tag === 4 && j.stateNode.containerInfo === z.containerInfo && j.stateNode.implementation === z.implementation) {
                    n(
                      _,
                      j.sibling
                    ), L = o(j, z.children || []), L.return = _, _ = L;
                    break e;
                  } else {
                    n(_, j);
                    break;
                  }
                else t(_, j);
                j = j.sibling;
              }
              L = Qc(z, _.mode, L), L.return = _, _ = L;
            }
            return p(_);
          case xe:
            return z = ni(z), ye(
              _,
              j,
              z,
              L
            );
        }
        if (Ce(z))
          return J(
            _,
            j,
            z,
            L
          );
        if (le(z)) {
          if (W = le(z), typeof W != "function") throw Error(l(150));
          return z = W.call(z), ee(
            _,
            j,
            z,
            L
          );
        }
        if (typeof z.then == "function")
          return ye(
            _,
            j,
            Mr(z),
            L
          );
        if (z.$$typeof === Ae)
          return ye(
            _,
            j,
            kr(_, z),
            L
          );
        Cr(_, z);
      }
      return typeof z == "string" && z !== "" || typeof z == "number" || typeof z == "bigint" ? (z = "" + z, j !== null && j.tag === 6 ? (n(_, j.sibling), L = o(j, z), L.return = _, _ = L) : (n(_, j), L = Kc(z, _.mode, L), L.return = _, _ = L), p(_)) : n(_, j);
    }
    return function(_, j, z, L) {
      try {
        Fs = 0;
        var W = ye(
          _,
          j,
          z,
          L
        );
        return Yi = null, W;
      } catch (ie) {
        if (ie === qi || ie === Er) throw ie;
        var je = Et(29, ie, null, _.mode);
        return je.lanes = L, je.return = _, je;
      }
    };
  }
  var ii = pp(!0), gp = pp(!1), ya = !1;
  function iu(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function su(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function xa(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function ba(e, t, n) {
    var s = e.updateQueue;
    if (s === null) return null;
    if (s = s.shared, (ze & 2) !== 0) {
      var o = s.pending;
      return o === null ? t.next = t : (t.next = o.next, o.next = t), s.pending = t, t = xr(e), Im(e, null, n), t;
    }
    return yr(e, s, t, n), xr(e);
  }
  function Ws(e, t, n) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194048) !== 0)) {
      var s = t.lanes;
      s &= e.pendingLanes, n |= s, t.lanes = n, am(e, n);
    }
  }
  function lu(e, t) {
    var n = e.updateQueue, s = e.alternate;
    if (s !== null && (s = s.updateQueue, n === s)) {
      var o = null, c = null;
      if (n = n.firstBaseUpdate, n !== null) {
        do {
          var p = {
            lane: n.lane,
            tag: n.tag,
            payload: n.payload,
            callback: null,
            next: null
          };
          c === null ? o = c = p : c = c.next = p, n = n.next;
        } while (n !== null);
        c === null ? o = c = t : c = c.next = t;
      } else o = c = t;
      n = {
        baseState: s.baseState,
        firstBaseUpdate: o,
        lastBaseUpdate: c,
        shared: s.shared,
        callbacks: s.callbacks
      }, e.updateQueue = n;
      return;
    }
    e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
  }
  var ru = !1;
  function Is() {
    if (ru) {
      var e = Hi;
      if (e !== null) throw e;
    }
  }
  function el(e, t, n, s) {
    ru = !1;
    var o = e.updateQueue;
    ya = !1;
    var c = o.firstBaseUpdate, p = o.lastBaseUpdate, b = o.shared.pending;
    if (b !== null) {
      o.shared.pending = null;
      var S = b, M = S.next;
      S.next = null, p === null ? c = M : p.next = M, p = S;
      var D = e.alternate;
      D !== null && (D = D.updateQueue, b = D.lastBaseUpdate, b !== p && (b === null ? D.firstBaseUpdate = M : b.next = M, D.lastBaseUpdate = S));
    }
    if (c !== null) {
      var B = o.baseState;
      p = 0, D = M = S = null, b = c;
      do {
        var E = b.lane & -536870913, R = E !== b.lane;
        if (R ? (Te & E) === E : (s & E) === E) {
          E !== 0 && E === ei && (ru = !0), D !== null && (D = D.next = {
            lane: 0,
            tag: b.tag,
            payload: b.payload,
            callback: null,
            next: null
          });
          e: {
            var J = e, ee = b;
            E = t;
            var ye = n;
            switch (ee.tag) {
              case 1:
                if (J = ee.payload, typeof J == "function") {
                  B = J.call(ye, B, E);
                  break e;
                }
                B = J;
                break e;
              case 3:
                J.flags = J.flags & -65537 | 128;
              case 0:
                if (J = ee.payload, E = typeof J == "function" ? J.call(ye, B, E) : J, E == null) break e;
                B = K({}, B, E);
                break e;
              case 2:
                ya = !0;
            }
          }
          E = b.callback, E !== null && (e.flags |= 64, R && (e.flags |= 8192), R = o.callbacks, R === null ? o.callbacks = [E] : R.push(E));
        } else
          R = {
            lane: E,
            tag: b.tag,
            payload: b.payload,
            callback: b.callback,
            next: null
          }, D === null ? (M = D = R, S = B) : D = D.next = R, p |= E;
        if (b = b.next, b === null) {
          if (b = o.shared.pending, b === null)
            break;
          R = b, b = R.next, R.next = null, o.lastBaseUpdate = R, o.shared.pending = null;
        }
      } while (!0);
      D === null && (S = B), o.baseState = S, o.firstBaseUpdate = M, o.lastBaseUpdate = D, c === null && (o.shared.lanes = 0), Aa |= p, e.lanes = p, e.memoizedState = B;
    }
  }
  function vp(e, t) {
    if (typeof e != "function")
      throw Error(l(191, e));
    e.call(t);
  }
  function yp(e, t) {
    var n = e.callbacks;
    if (n !== null)
      for (e.callbacks = null, e = 0; e < n.length; e++)
        vp(n[e], t);
  }
  var wa = Tn(null), zr = Tn(0);
  function xp(e, t) {
    e = na, qe(zr, e), qe(wa, t), na = e | t.baseLanes;
  }
  function ou() {
    qe(zr, na), qe(wa, wa.current);
  }
  function cu() {
    na = zr.current, ft(wa), ft(zr);
  }
  var mt = Tn(null), xt = null;
  function Sa(e) {
    var t = e.alternate;
    qe(pt, pt.current & 1), qe(mt, e), xt === null && (t === null || wa.current !== null || t.memoizedState !== null) && (xt = e);
  }
  function uu(e) {
    qe(pt, pt.current), qe(mt, e), xt === null && (xt = e);
  }
  function bp(e) {
    e.tag === 22 ? (qe(pt, pt.current), qe(mt, e), xt === null && (xt = e)) : Ta();
  }
  function Ta() {
    qe(pt, pt.current), qe(mt, mt.current);
  }
  function Bt(e) {
    ft(mt), xt === e && (xt = null), ft(pt);
  }
  var pt = Tn(0);
  function tl(e, t) {
    qe(mt, mt.current), qe(pt, t);
  }
  function fu(e) {
    ft(pt), ft(mt), xt === e && (xt = null);
  }
  function Or(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var n = t.memoizedState;
        if (n !== null && (n = n.dehydrated, n === null || Rf(n) || Df(n)))
          return t;
      } else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
        if ((t.flags & 128) !== 0) return t;
      } else if (t.child !== null) {
        t.child.return = t, t = t.child;
        continue;
      }
      if (t === e) break;
      for (; t.sibling === null; ) {
        if (t.return === null || t.return === e) return null;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
    return null;
  }
  var Wn = 0, ve = null, Ue = null, We = null, Rr = !1, Gi = !1, si = !1, Dr = 0, nl = 0, Xi = null, t2 = 0;
  function Ze() {
    throw Error(l(321));
  }
  function du(e, t) {
    if (t === null) return !1;
    for (var n = 0; n < t.length && n < e.length; n++)
      if (!Lt(e[n], t[n])) return !1;
    return !0;
  }
  function hu(e, t, n, s, o, c) {
    return Wn = c, ve = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, ne.H = e === null || e.memoizedState === null ? a0 : i0, si = !1, c = n(s, o), si = !1, Gi && (c = Sp(
      t,
      n,
      s,
      o
    )), wp(e), c;
  }
  function wp(e) {
    ne.H = Yr;
    var t = Ue !== null && Ue.next !== null;
    if (Wn = 0, We = Ue = ve = null, Rr = !1, nl = 0, Xi = null, t) throw Error(l(300));
    e === null || Ie || (e = e.dependencies, e !== null && Nr(e) && (Ie = !0));
  }
  function Sp(e, t, n, s) {
    ve = e;
    var o = 0;
    do {
      if (Gi && (Xi = null), nl = 0, Gi = !1, 25 <= o) throw Error(l(301));
      if (o += 1, We = Ue = null, e.updateQueue != null) {
        var c = e.updateQueue;
        c.lastEffect = null, c.events = null, c.stores = null, c.memoCache != null && (c.memoCache.index = 0);
      }
      ne.H = c2, c = t(n, s);
    } while (Gi);
    return c;
  }
  function n2() {
    var e = ne.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? al(t) : t, e = e.useState()[0], (Ue !== null ? Ue.memoizedState : null) !== e && (ve.flags |= 1024), t;
  }
  function mu() {
    var e = Dr !== 0;
    return Dr = 0, e;
  }
  function pu(e, t, n) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
  }
  function gu(e) {
    if (Rr) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      Rr = !1;
    }
    Wn = 0, We = Ue = ve = null, Gi = !1, nl = Dr = 0, Xi = null;
  }
  function wt() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return We === null ? ve.memoizedState = We = e : We = We.next = e, We;
  }
  function Je() {
    if (Ue === null) {
      var e = ve.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Ue.next;
    var t = We === null ? ve.memoizedState : We.next;
    if (t !== null)
      We = t, Ue = e;
    else {
      if (e === null)
        throw ve.alternate === null ? Error(l(467)) : Error(l(310));
      Ue = e, e = {
        memoizedState: Ue.memoizedState,
        baseState: Ue.baseState,
        baseQueue: Ue.baseQueue,
        queue: Ue.queue,
        next: null
      }, We === null ? ve.memoizedState = We = e : We = We.next = e;
    }
    return We;
  }
  function Vr() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function al(e) {
    var t = nl;
    return nl += 1, Xi === null && (Xi = []), e = dp(Xi, e, t), t = ve, (We === null ? t.memoizedState : We.next) === null && (t = t.alternate, ne.H = t === null || t.memoizedState === null ? a0 : i0), e;
  }
  function Ur(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return al(e);
      if (e.$$typeof === X) return;
      if (e.$$typeof === Ae) return ht(e);
    }
    throw Error(l(438, String(e)));
  }
  function vu(e) {
    var t = null, n = ve.updateQueue;
    if (n !== null && (t = n.memoCache), t == null) {
      var s = ve.alternate;
      s !== null && (s = s.updateQueue, s !== null && (s = s.memoCache, s != null && (t = {
        data: s.data.map(function(o) {
          return o.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), n === null && (n = Vr(), ve.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0)
      for (n = t.data[t.index] = Array(e), s = 0; s < e; s++)
        n[s] = ra;
    return t.index++, n;
  }
  function In(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function Lr(e) {
    var t = Je();
    return yu(t, Ue, e);
  }
  function yu(e, t, n) {
    var s = e.queue;
    if (s === null) throw Error(l(311));
    s.lastRenderedReducer = n;
    var o = e.baseQueue, c = s.pending;
    if (c !== null) {
      if (o !== null) {
        var p = o.next;
        o.next = c.next, c.next = p;
      }
      t.baseQueue = o = c, s.pending = null;
    }
    if (c = e.baseState, o === null) e.memoizedState = c;
    else {
      t = o.next;
      var b = p = null, S = null, M = t, D = !1;
      do {
        var B = M.lane & -536870913;
        if (B !== M.lane ? (Te & B) === B : (Wn & B) === B) {
          var E = M.revertLane;
          if (E === 0)
            S !== null && (S = S.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: M.action,
              hasEagerState: M.hasEagerState,
              eagerState: M.eagerState,
              next: null
            }), B === ei && (D = !0);
          else if ((Wn & E) === E) {
            M = M.next, E === ei && (D = !0);
            continue;
          } else
            B = {
              lane: 0,
              revertLane: M.revertLane,
              gesture: null,
              action: M.action,
              hasEagerState: M.hasEagerState,
              eagerState: M.eagerState,
              next: null
            }, S === null ? (b = S = B, p = c) : S = S.next = B, ve.lanes |= E, Aa |= E;
          B = M.action, si && n(c, B), c = M.hasEagerState ? M.eagerState : n(c, B);
        } else
          E = {
            lane: B,
            revertLane: M.revertLane,
            gesture: M.gesture,
            action: M.action,
            hasEagerState: M.hasEagerState,
            eagerState: M.eagerState,
            next: null
          }, S === null ? (b = S = E, p = c) : S = S.next = E, ve.lanes |= B, Aa |= B;
        M = M.next;
      } while (M !== null && M !== t);
      if (S === null ? p = c : S.next = b, !Lt(c, e.memoizedState) && (Ie = !0, D && (n = Hi, n !== null)))
        throw n;
      e.memoizedState = c, e.baseState = p, e.baseQueue = S, s.lastRenderedState = c;
    }
    return o === null && (s.lanes = 0), [e.memoizedState, s.dispatch];
  }
  function xu(e) {
    var t = Je(), n = t.queue;
    if (n === null) throw Error(l(311));
    n.lastRenderedReducer = e;
    var s = n.dispatch, o = n.pending, c = t.memoizedState;
    if (o !== null) {
      n.pending = null;
      var p = o = o.next;
      do
        c = e(c, p.action), p = p.next;
      while (p !== o);
      Lt(c, t.memoizedState) || (Ie = !0), t.memoizedState = c, t.baseQueue === null && (t.baseState = c), n.lastRenderedState = c;
    }
    return [c, s];
  }
  function Tp(e, t, n) {
    var s = ve, o = Je(), c = be;
    if (c) {
      if (n === void 0) throw Error(l(407));
      n = n();
    } else n = t();
    var p = !Lt(
      (Ue || o).memoizedState,
      n
    );
    if (p && (o.memoizedState = n, Ie = !0), o = o.queue, Su(kp.bind(null, s, o, e), [
      e
    ]), e = o.getSnapshot !== t || p || We !== null && (We.memoizedState.tag & 1) !== 0, $i(
      e ? 9 : 8,
      { destroy: void 0 },
      Np.bind(null, s, o, n, t),
      null
    ), e) {
      if (s.flags |= 2048, Be === null) throw Error(l(349));
      c || (Wn & 127) !== 0 || jp(s, t, n);
    }
    return n;
  }
  function jp(e, t, n) {
    e.flags |= 16384, e = { getSnapshot: t, value: n }, t = ve.updateQueue, t === null ? (t = Vr(), ve.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
  }
  function Np(e, t, n, s) {
    t.value = n, t.getSnapshot = s, Ap(t) && Ep(e);
  }
  function kp(e, t, n) {
    return n(function() {
      Ap(t) && Ep(e);
    });
  }
  function Ap(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var n = t();
      return !Lt(e, n);
    } catch {
      return !0;
    }
  }
  function Ep(e) {
    var t = Qa(e, 2);
    t !== null && zt(t, e, 2);
  }
  function bu(e) {
    var t = wt();
    if (typeof e == "function") {
      var n = e;
      if (e = n(), si) {
        ua(!0);
        try {
          n();
        } finally {
          ua(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: In,
      lastRenderedState: e
    }, t;
  }
  function _p(e, t, n, s) {
    return e.baseState = n, yu(
      e,
      Ue,
      typeof s == "function" ? s : In
    );
  }
  function a2(e, t, n, s, o) {
    if (qr(e)) throw Error(l(485));
    if (e = t.action, e !== null) {
      var c = {
        payload: o,
        action: e,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(p) {
          c.listeners.push(p);
        }
      };
      ne.T !== null ? n(!0) : c.isTransition = !1, s(c), n = t.pending, n === null ? (c.next = t.pending = c, Mp(t, c)) : (c.next = n.next, t.pending = n.next = c);
    }
  }
  function Mp(e, t) {
    var n = t.action, s = t.payload, o = e.state;
    if (t.isTransition) {
      var c = ne.T, p = {};
      p.types = c !== null ? c.types : null, ne.T = p;
      try {
        var b = n(o, s), S = ne.S;
        S !== null && S(p, b), Cp(e, t, b);
      } catch (M) {
        wu(e, t, M);
      } finally {
        c !== null && p.types !== null && (c.types = p.types), ne.T = c;
      }
    } else
      try {
        c = n(o, s), Cp(e, t, c);
      } catch (M) {
        wu(e, t, M);
      }
  }
  function Cp(e, t, n) {
    n !== null && typeof n == "object" && typeof n.then == "function" ? n.then(
      function(s) {
        zp(e, t, s);
      },
      function(s) {
        return wu(e, t, s);
      }
    ) : zp(e, t, n);
  }
  function zp(e, t, n) {
    t.status = "fulfilled", t.value = n, Op(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, Mp(e, n)));
  }
  function wu(e, t, n) {
    var s = e.pending;
    if (e.pending = null, s !== null) {
      s = s.next;
      do
        t.status = "rejected", t.reason = n, Op(t), t = t.next;
      while (t !== s);
    }
    e.action = null;
  }
  function Op(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function Rp(e, t) {
    return t;
  }
  function Dp(e, t) {
    if (be) {
      var n = Be.formState;
      if (n !== null) {
        e: {
          var s = ve;
          if (be) {
            if (Ye) {
              t: {
                for (var o = Ye, c = Wt; o.nodeType !== 8; ) {
                  if (!c) {
                    o = null;
                    break t;
                  }
                  if (o = en(
                    o.nextSibling
                  ), o === null) {
                    o = null;
                    break t;
                  }
                }
                c = o.data, o = c === "F!" || c === "F" ? o : null;
              }
              if (o) {
                Ye = en(
                  o.nextSibling
                ), s = o.data === "F!";
                break e;
              }
            }
            pa(s);
          }
          s = !1;
        }
        s && (t = n[0]);
      }
    }
    return n = wt(), n.memoizedState = n.baseState = t, s = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Rp,
      lastRenderedState: t
    }, n.queue = s, n = e0.bind(
      null,
      ve,
      s
    ), s.dispatch = n, s = bu(!1), c = Au.bind(
      null,
      ve,
      !1,
      s.queue
    ), s = wt(), o = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, s.queue = o, n = a2.bind(
      null,
      ve,
      o,
      c,
      n
    ), o.dispatch = n, s.memoizedState = e, [t, n, !1];
  }
  function Vp(e) {
    var t = Je();
    return Up(t, Ue, e);
  }
  function Up(e, t, n) {
    if (t = yu(
      e,
      t,
      Rp
    )[0], e = Lr(In)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var s = al(t);
      } catch (p) {
        throw p === qi ? Er : p;
      }
    else s = t;
    t = Je();
    var o = t.queue, c = o.dispatch;
    return n !== t.memoizedState && (ve.flags |= 2048, $i(
      9,
      { destroy: void 0 },
      i2.bind(null, o, n),
      null
    )), [s, c, e];
  }
  function i2(e, t) {
    e.action = t;
  }
  function Lp(e) {
    var t = Je(), n = Ue;
    if (n !== null)
      return Up(t, n, e);
    Je(), t = t.memoizedState, n = Je();
    var s = n.queue.dispatch;
    return n.memoizedState = e, [t, s, !1];
  }
  function $i(e, t, n, s) {
    return e = { tag: e, create: n, deps: s, inst: t, next: null }, t = ve.updateQueue, t === null && (t = Vr(), ve.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (s = n.next, n.next = e, e.next = s, t.lastEffect = e), e;
  }
  function Bp() {
    return Je().memoizedState;
  }
  function Br(e, t, n, s) {
    var o = wt();
    ve.flags |= e, o.memoizedState = $i(
      1 | t,
      { destroy: void 0 },
      n,
      s === void 0 ? null : s
    );
  }
  function Hr(e, t, n, s) {
    var o = Je();
    s = s === void 0 ? null : s;
    var c = o.memoizedState.inst;
    Ue !== null && s !== null && du(s, Ue.memoizedState.deps) ? o.memoizedState = $i(t, c, n, s) : (ve.flags |= e, o.memoizedState = $i(
      1 | t,
      c,
      n,
      s
    ));
  }
  function Hp(e, t) {
    Br(8390656, 8, e, t);
  }
  function Su(e, t) {
    Hr(2048, 8, e, t);
  }
  function s2(e) {
    ve.flags |= 4;
    var t = ve.updateQueue;
    if (t === null)
      t = Vr(), ve.updateQueue = t, t.events = [e];
    else {
      var n = t.events;
      n === null ? t.events = [e] : n.push(e);
    }
  }
  function qp(e) {
    var t = Je().memoizedState;
    return s2({ ref: t, nextImpl: e }), function() {
      if ((ze & 2) !== 0) throw Error(l(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function Yp(e, t) {
    return Hr(4, 2, e, t);
  }
  function Gp(e, t) {
    return Hr(4, 4, e, t);
  }
  function Xp(e, t) {
    if (typeof t == "function") {
      e = e();
      var n = t(e);
      return function() {
        typeof n == "function" ? n() : t(null);
      };
    }
    if (t != null)
      return e = e(), t.current = e, function() {
        t.current = null;
      };
  }
  function $p(e, t, n) {
    n = n != null ? n.concat([e]) : null, Hr(4, 4, Xp.bind(null, t, e), n);
  }
  function Tu() {
  }
  function Zp(e, t) {
    var n = Je();
    t = t === void 0 ? null : t;
    var s = n.memoizedState;
    return t !== null && du(t, s[1]) ? s[0] : (n.memoizedState = [e, t], e);
  }
  function Kp(e, t) {
    var n = Je();
    t = t === void 0 ? null : t;
    var s = n.memoizedState;
    if (t !== null && du(t, s[1]))
      return s[0];
    if (s = e(), si) {
      ua(!0);
      try {
        e();
      } finally {
        ua(!1);
      }
    }
    return n.memoizedState = [s, t], s;
  }
  function ju(e, t, n) {
    return n === void 0 || (Wn & 1073741824) !== 0 && (Te & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = n, e = ag(), ve.lanes |= e, Aa |= e, n);
  }
  function Qp(e, t, n, s) {
    return Lt(n, t) ? n : wa.current !== null ? (e = ju(e, n, s), Lt(e, t) || (Ie = !0), e) : (Wn & 106) === 0 || (Wn & 1073741824) !== 0 && (Te & 261930) === 0 ? (Ie = !0, e.memoizedState = n) : (e = ag(), ve.lanes |= e, Aa |= e, t);
  }
  function Pp(e, t, n, s, o) {
    var c = fe.p;
    fe.p = c !== 0 && 8 > c ? c : 8;
    var p = ne.T, b = {};
    b.types = p !== null ? p.types : null, ne.T = b, Au(e, !1, t, n);
    try {
      var S = o(), M = ne.S;
      if (M !== null && M(b, S), S !== null && typeof S == "object" && typeof S.then == "function") {
        var D = e2(
          S,
          s
        );
        il(
          e,
          t,
          D,
          Gt(e)
        );
      } else
        il(
          e,
          t,
          s,
          Gt(e)
        );
    } catch (B) {
      il(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: B },
        Gt()
      );
    } finally {
      fe.p = c, p !== null && b.types !== null && (p.types = b.types), ne.T = p;
    }
  }
  function l2() {
  }
  function Nu(e, t, n, s) {
    if (e.tag !== 5) throw Error(l(476));
    var o = Jp(e).queue;
    Pp(
      e,
      o,
      t,
      Yn,
      n === null ? l2 : function() {
        return Fp(e), n(s);
      }
    );
  }
  function Jp(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: Yn,
      baseState: Yn,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: In,
        lastRenderedState: Yn
      },
      next: null
    };
    var n = {};
    return t.next = {
      memoizedState: n,
      baseState: n,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: In,
        lastRenderedState: n
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function Fp(e) {
    var t = Jp(e);
    t.next === null && (t = e.alternate.memoizedState), il(
      e,
      t.next.queue,
      {},
      Gt()
    );
  }
  function ku() {
    return ht(us);
  }
  function Wp() {
    return Je().memoizedState;
  }
  function Ip() {
    return Je().memoizedState;
  }
  function r2(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var n = Gt();
          e = xa(n);
          var s = ba(t, e, n);
          s !== null && (zt(s, t, n), Ws(s, t, n)), t = { cache: eu() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function o2(e, t, n) {
    var s = Gt();
    n = {
      lane: s,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, qr(e) ? t0(t, n) : (n = $c(e, t, n, s), n !== null && (zt(n, e, s), n0(n, t, s)));
  }
  function e0(e, t, n) {
    var s = Gt();
    il(e, t, n, s);
  }
  function il(e, t, n, s) {
    var o = {
      lane: s,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (qr(e)) t0(t, o);
    else {
      var c = e.alternate;
      if (e.lanes === 0 && (c === null || c.lanes === 0) && (c = t.lastRenderedReducer, c !== null))
        try {
          var p = t.lastRenderedState, b = c(p, n);
          if (o.hasEagerState = !0, o.eagerState = b, Lt(b, p))
            return yr(e, t, o, 0), Be === null && vr(), !1;
        } catch {
        }
      if (n = $c(e, t, o, s), n !== null)
        return zt(n, e, s), n0(n, t, s), !0;
    }
    return !1;
  }
  function Au(e, t, n, s) {
    if (s = {
      lane: 2,
      revertLane: yf(),
      gesture: null,
      action: s,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, qr(e)) {
      if (t) throw Error(l(479));
    } else
      t = $c(
        e,
        n,
        s,
        2
      ), t !== null && zt(t, e, 2);
  }
  function qr(e) {
    var t = e.alternate;
    return e === ve || t !== null && t === ve;
  }
  function t0(e, t) {
    Gi = Rr = !0;
    var n = e.pending;
    n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
  }
  function n0(e, t, n) {
    if ((n & 4194048) !== 0) {
      var s = t.lanes;
      s &= e.pendingLanes, n |= s, t.lanes = n, am(e, n);
    }
  }
  var Yr = {
    readContext: ht,
    use: Ur,
    useCallback: Ze,
    useContext: Ze,
    useEffect: Ze,
    useImperativeHandle: Ze,
    useLayoutEffect: Ze,
    useInsertionEffect: Ze,
    useMemo: Ze,
    useReducer: Ze,
    useRef: Ze,
    useState: Ze,
    useDebugValue: Ze,
    useDeferredValue: Ze,
    useTransition: Ze,
    useSyncExternalStore: Ze,
    useId: Ze,
    useHostTransitionStatus: Ze,
    useFormState: Ze,
    useActionState: Ze,
    useOptimistic: Ze,
    useMemoCache: Ze,
    useCacheRefresh: Ze,
    useEffectEvent: Ze
  }, a0 = {
    readContext: ht,
    use: Ur,
    useCallback: function(e, t) {
      return wt().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: ht,
    useEffect: Hp,
    useImperativeHandle: function(e, t, n) {
      n = n != null ? n.concat([e]) : null, Br(
        4194308,
        4,
        Xp.bind(null, t, e),
        n
      );
    },
    useLayoutEffect: function(e, t) {
      return Br(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      Br(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var n = wt();
      t = t === void 0 ? null : t;
      var s = e();
      if (si) {
        ua(!0);
        try {
          e();
        } finally {
          ua(!1);
        }
      }
      return n.memoizedState = [s, t], s;
    },
    useReducer: function(e, t, n) {
      var s = wt();
      if (n !== void 0) {
        var o = n(t);
        if (si) {
          ua(!0);
          try {
            n(t);
          } finally {
            ua(!1);
          }
        }
      } else o = t;
      return s.memoizedState = s.baseState = o, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: o
      }, s.queue = e, e = e.dispatch = o2.bind(
        null,
        ve,
        e
      ), [s.memoizedState, e];
    },
    useRef: function(e) {
      var t = wt();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = bu(e);
      var t = e.queue, n = e0.bind(null, ve, t);
      return t.dispatch = n, [e.memoizedState, n];
    },
    useDebugValue: Tu,
    useDeferredValue: function(e, t) {
      var n = wt();
      return ju(n, e, t);
    },
    useTransition: function() {
      var e = bu(!1);
      return e = Pp.bind(
        null,
        ve,
        e.queue,
        !0,
        !1
      ), wt().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, n) {
      var s = ve, o = wt();
      if (be) {
        if (n === void 0)
          throw Error(l(407));
        n = n();
      } else {
        if (n = t(), Be === null)
          throw Error(l(349));
        (Te & 127) !== 0 || jp(s, t, n);
      }
      o.memoizedState = n;
      var c = { value: n, getSnapshot: t };
      return o.queue = c, Hp(kp.bind(null, s, c, e), [
        e
      ]), s.flags |= 2048, $i(
        9,
        { destroy: void 0 },
        Np.bind(
          null,
          s,
          c,
          n,
          t
        ),
        null
      ), n;
    },
    useId: function() {
      var e = wt(), t = Be.identifierPrefix;
      if (be) {
        var n = An, s = kn;
        n = (s & ~(1 << 32 - Vt(s) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = Dr++, 0 < n && (t += "H" + n.toString(32)), t += "_";
      } else
        n = t2++, t = "_" + t + "r_" + n.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: ku,
    useFormState: Dp,
    useActionState: Dp,
    useOptimistic: function(e) {
      var t = wt();
      t.memoizedState = t.baseState = e;
      var n = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = n, t = Au.bind(
        null,
        ve,
        !0,
        n
      ), n.dispatch = t, [e, t];
    },
    useMemoCache: vu,
    useCacheRefresh: function() {
      return wt().memoizedState = r2.bind(
        null,
        ve
      );
    },
    useEffectEvent: function(e) {
      var t = wt(), n = { impl: e };
      return t.memoizedState = n, function() {
        if ((ze & 2) !== 0)
          throw Error(l(440));
        return n.impl.apply(void 0, arguments);
      };
    }
  }, i0 = {
    readContext: ht,
    use: Ur,
    useCallback: Zp,
    useContext: ht,
    useEffect: Su,
    useImperativeHandle: $p,
    useInsertionEffect: Yp,
    useLayoutEffect: Gp,
    useMemo: Kp,
    useReducer: Lr,
    useRef: Bp,
    useState: function() {
      return Lr(In);
    },
    useDebugValue: Tu,
    useDeferredValue: function(e, t) {
      var n = Je();
      return Qp(
        n,
        Ue.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = Lr(In)[0], t = Je().memoizedState;
      return [
        typeof e == "boolean" ? e : al(e),
        t
      ];
    },
    useSyncExternalStore: Tp,
    useId: Wp,
    useHostTransitionStatus: ku,
    useFormState: Vp,
    useActionState: Vp,
    useOptimistic: function(e, t) {
      var n = Je();
      return _p(n, Ue, e, t);
    },
    useMemoCache: vu,
    useCacheRefresh: Ip,
    useEffectEvent: qp
  }, c2 = {
    readContext: ht,
    use: Ur,
    useCallback: Zp,
    useContext: ht,
    useEffect: Su,
    useImperativeHandle: $p,
    useInsertionEffect: Yp,
    useLayoutEffect: Gp,
    useMemo: Kp,
    useReducer: xu,
    useRef: Bp,
    useState: function() {
      return xu(In);
    },
    useDebugValue: Tu,
    useDeferredValue: function(e, t) {
      var n = Je();
      return Ue === null ? ju(n, e, t) : Qp(
        n,
        Ue.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = xu(In)[0], t = Je().memoizedState;
      return [
        typeof e == "boolean" ? e : al(e),
        t
      ];
    },
    useSyncExternalStore: Tp,
    useId: Wp,
    useHostTransitionStatus: ku,
    useFormState: Lp,
    useActionState: Lp,
    useOptimistic: function(e, t) {
      var n = Je();
      return Ue !== null ? _p(n, Ue, e, t) : (n.baseState = e, [e, n.queue.dispatch]);
    },
    useMemoCache: vu,
    useCacheRefresh: Ip,
    useEffectEvent: qp
  };
  function Eu(e, t, n, s) {
    t = e.memoizedState, n = n(s, t), n = n == null ? t : K({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
  }
  var _u = {
    enqueueSetState: function(e, t, n) {
      e = e._reactInternals;
      var s = Gt(), o = xa(s);
      o.payload = t, n != null && (o.callback = n), t = ba(e, o, s), t !== null && (zt(t, e, s), Ws(t, e, s));
    },
    enqueueReplaceState: function(e, t, n) {
      e = e._reactInternals;
      var s = Gt(), o = xa(s);
      o.tag = 1, o.payload = t, n != null && (o.callback = n), t = ba(e, o, s), t !== null && (zt(t, e, s), Ws(t, e, s));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var n = Gt(), s = xa(n);
      s.tag = 2, t != null && (s.callback = t), t = ba(e, s, n), t !== null && (zt(t, e, n), Ws(t, e, n));
    }
  };
  function s0(e, t, n, s, o, c, p) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(s, c, p) : t.prototype && t.prototype.isPureReactComponent ? !Xs(n, s) || !Xs(o, c) : !0;
  }
  function l0(e, t, n, s) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, s), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, s), t.state !== e && _u.enqueueReplaceState(t, t.state, null);
  }
  function li(e, t) {
    var n = t;
    if ("ref" in t) {
      n = {};
      for (var s in t)
        s !== "ref" && (n[s] = t[s]);
    }
    if (e = e.defaultProps) {
      n === t && (n = K({}, n));
      for (var o in e)
        n[o] === void 0 && (n[o] = e[o]);
    }
    return n;
  }
  function r0(e) {
    gr(e);
  }
  function o0(e) {
    console.error(e);
  }
  function c0(e) {
    gr(e);
  }
  function Gr(e, t) {
    try {
      var n = e.onUncaughtError;
      n(t.value, { componentStack: t.stack });
    } catch (s) {
      setTimeout(function() {
        throw s;
      });
    }
  }
  function u0(e, t, n) {
    try {
      var s = e.onCaughtError;
      s(n.value, {
        componentStack: n.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (o) {
      setTimeout(function() {
        throw o;
      });
    }
  }
  function Mu(e, t, n) {
    return n = xa(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
      Gr(e, t);
    }, n;
  }
  function f0(e) {
    return e = xa(e), e.tag = 3, e;
  }
  function d0(e, t, n, s) {
    var o = n.type.getDerivedStateFromError;
    if (typeof o == "function") {
      var c = s.value;
      e.payload = function() {
        return o(c);
      }, e.callback = function() {
        u0(t, n, s);
      };
    }
    var p = n.stateNode;
    p !== null && typeof p.componentDidCatch == "function" && (e.callback = function() {
      u0(t, n, s), typeof o != "function" && (Ea === null ? Ea = /* @__PURE__ */ new Set([this]) : Ea.add(this));
      var b = s.stack;
      this.componentDidCatch(s.value, {
        componentStack: b !== null ? b : ""
      });
    });
  }
  function u2(e, t, n, s, o) {
    if (n.flags |= 32768, s !== null && typeof s == "object" && typeof s.then == "function") {
      if (t = n.alternate, t !== null && Wa(
        t,
        n,
        o,
        !0
      ), n = mt.current, n !== null) {
        switch (n.tag) {
          case 31:
          case 13:
          case 19:
            return xt === null ? uo() : n.alternate === null && Ke === 0 && (Ke = 3), n.flags &= -257, n.flags |= 65536, n.lanes = o, s === _r ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([s]) : t.add(s), pf(e, s, o)), !1;
          case 22:
            return n.flags |= 65536, s === _r ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([s])
            }, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([s]) : n.add(s)), pf(e, s, o)), !1;
        }
        throw Error(l(435, n.tag));
      }
      return pf(e, s, o), uo(), !1;
    }
    if (be)
      return t = mt.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = o, s !== Jc && (e = Error(l(422), { cause: s }), Ks(Pt(e, n)))) : (s !== Jc && (t = Error(l(423), {
        cause: s
      }), Ks(
        Pt(t, n)
      )), e = e.current.alternate, e.flags |= 65536, o &= -o, e.lanes |= o, s = Pt(s, n), o = Mu(
        e.stateNode,
        s,
        o
      ), lu(e, o), Ke !== 4 && (Ke = 2)), !1;
    var c = Error(l(520), { cause: s });
    if (c = Pt(c, n), dl === null ? dl = [c] : dl.push(c), Ke !== 4 && (Ke = 2), t === null) return !0;
    s = Pt(s, n), n = t;
    do {
      switch (n.tag) {
        case 3:
          return n.flags |= 65536, e = o & -o, n.lanes |= e, e = Mu(n.stateNode, s, e), lu(n, e), !1;
        case 1:
          if (t = n.type, c = n.stateNode, (n.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || c !== null && typeof c.componentDidCatch == "function" && (Ea === null || !Ea.has(c))))
            return n.flags |= 65536, o &= -o, n.lanes |= o, o = f0(o), d0(
              o,
              e,
              n,
              s
            ), lu(n, o), !1;
          break;
        case 22:
          if (n.memoizedState !== null)
            return n.flags |= 65536, !1;
      }
      n = n.return;
    } while (n !== null);
    return !1;
  }
  var Cu = Error(l(461)), Ie = !1;
  function nt(e, t, n, s) {
    t.child = e === null ? gp(t, null, n, s) : ii(
      t,
      e.child,
      n,
      s
    );
  }
  function h0(e, t, n, s, o) {
    n = n.render;
    var c = t.ref;
    if ("ref" in s) {
      var p = {};
      for (var b in s)
        b !== "ref" && (p[b] = s[b]);
    } else p = s;
    return Ia(t), s = hu(
      e,
      t,
      n,
      p,
      c,
      o
    ), b = mu(), e !== null && !Ie ? (pu(e, t, o), ea(e, t, o)) : (be && b && Sr(t), t.flags |= 1, nt(e, t, s, o), t.child);
  }
  function m0(e, t, n, s, o) {
    if (e === null) {
      var c = n.type;
      return typeof c == "function" && !Zc(c) && c.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = c, p0(
        e,
        t,
        c,
        s,
        o
      )) : (e = br(
        n.type,
        null,
        s,
        t,
        t.mode,
        o
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (c = e.child, !Bu(e, o)) {
      var p = c.memoizedProps;
      if (n = n.compare, n = n !== null ? n : Xs, n(p, s) && e.ref === t.ref)
        return ea(e, t, o);
    }
    return t.flags |= 1, e = Qn(c, s), e.ref = t.ref, e.return = t, t.child = e;
  }
  function p0(e, t, n, s, o) {
    if (e !== null) {
      var c = e.memoizedProps;
      if (Xs(c, s) && e.ref === t.ref)
        if (Ie = !1, t.pendingProps = s = c, Bu(e, o))
          (e.flags & 131072) !== 0 && (Ie = !0);
        else
          return t.lanes = e.lanes, ea(e, t, o);
    }
    return zu(
      e,
      t,
      n,
      s,
      o
    );
  }
  function g0(e, t, n, s) {
    var o = s.children, c = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), s.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (c = c !== null ? c.baseLanes | n : n, e !== null) {
          for (s = t.child = e.child, o = 0; s !== null; )
            o = o | s.lanes | s.childLanes, s = s.sibling;
          s = o & ~c;
        } else s = 0, t.child = null;
        return v0(
          e,
          t,
          c,
          n,
          s
        );
      }
      if ((n & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && Ar(
          t,
          c !== null ? c.cachePool : null
        ), c !== null ? xp(t, c) : ou(), bp(t);
      else
        return s = t.lanes = 536870912, v0(
          e,
          t,
          c !== null ? c.baseLanes | n : n,
          n,
          s
        );
    } else
      c !== null ? (Ar(t, c.cachePool), xp(t, c), Ta(), t.memoizedState = null) : (e !== null && Ar(t, null), ou(), Ta());
    return nt(e, t, o, n), t.child;
  }
  function sl(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function v0(e, t, n, s, o) {
    var c = nu();
    return c = c === null ? null : { parent: Fe._currentValue, pool: c }, t.memoizedState = {
      baseLanes: n,
      cachePool: c
    }, e !== null && Ar(t, null), ou(), bp(t), e !== null && Wa(e, t, s, !0), t.childLanes = o, null;
  }
  function Xr(e, t) {
    return t = $r(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function y0(e, t, n) {
    return ii(t, e.child, null, n), e = Xr(t, t.pendingProps), e.flags |= 2, Bt(t), t.memoizedState = null, e;
  }
  function f2(e, t, n) {
    var s = t.pendingProps, o = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (be) {
        if (s.mode === "hidden")
          return e = Xr(t, s), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, sl(null, e);
        if (uu(t), (e = Ye) ? (e = Xg(
          e,
          Wt
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: ha !== null ? { id: kn, overflow: An } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = tp(e), n.return = t, t.child = n, lt = t, Ye = null)) : e = null, e === null) throw pa(t);
        return t.lanes = 536870912, null;
      }
      return Xr(t, s);
    }
    var c = e.memoizedState;
    if (c !== null) {
      var p = c.dehydrated;
      if (uu(t), o)
        if (t.flags & 256)
          t.flags &= -257, t = y0(
            e,
            t,
            n
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(l(558));
      else if (Ie || Wa(e, t, n, !1), o = (n & e.childLanes) !== 0, Ie || o) {
        if (wa.current === null) {
          if (s = Be, s !== null && (p = im(s, n), p !== 0 && p !== c.retryLane))
            throw c.retryLane = p, Qa(e, p), zt(s, e, p), Cu;
          uo();
        }
        t = y0(
          e,
          t,
          n
        );
      } else
        e = c.treeContext, Ye = en(p.nextSibling), lt = t, be = !0, ma = null, Wt = !1, e !== null && ip(t, e), t = Xr(t, s), t.flags |= 134221824;
      return t;
    }
    return e = Qn(e.child, {
      mode: s.mode,
      children: s.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function Zi(e, t) {
    var n = t.ref;
    if (n === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof n != "function" && typeof n != "object")
        throw Error(l(284));
      (e === null || e.ref !== n) && (t.flags |= 4194816);
    }
  }
  function zu(e, t, n, s, o) {
    return Ia(t), n = hu(
      e,
      t,
      n,
      s,
      void 0,
      o
    ), s = mu(), e !== null && !Ie ? (pu(e, t, o), ea(e, t, o)) : (be && s && Sr(t), t.flags |= 1, nt(e, t, n, o), t.child);
  }
  function x0(e, t, n, s, o, c) {
    return Ia(t), t.updateQueue = null, n = Sp(
      t,
      s,
      n,
      o
    ), wp(e), s = mu(), e !== null && !Ie ? (pu(e, t, c), ea(e, t, c)) : (be && s && Sr(t), t.flags |= 1, nt(e, t, n, c), t.child);
  }
  function b0(e, t, n, s, o) {
    if (Ia(t), t.stateNode === null) {
      var c = Vi, p = n.contextType;
      typeof p == "object" && p !== null && (c = ht(p)), c = new n(s, c), t.memoizedState = c.state !== null && c.state !== void 0 ? c.state : null, c.updater = _u, t.stateNode = c, c._reactInternals = t, c = t.stateNode, c.props = s, c.state = t.memoizedState, c.refs = {}, iu(t), p = n.contextType, c.context = typeof p == "object" && p !== null ? ht(p) : Vi, c.state = t.memoizedState, p = n.getDerivedStateFromProps, typeof p == "function" && (Eu(
        t,
        n,
        p,
        s
      ), c.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof c.getSnapshotBeforeUpdate == "function" || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (p = c.state, typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount(), p !== c.state && _u.enqueueReplaceState(c, c.state, null), el(t, s, c, o), Is(), c.state = t.memoizedState), typeof c.componentDidMount == "function" && (t.flags |= 4194308), s = !0;
    } else if (e === null) {
      c = t.stateNode;
      var b = t.memoizedProps, S = li(n, b);
      c.props = S;
      var M = c.context, D = n.contextType;
      p = Vi, typeof D == "object" && D !== null && (p = ht(D));
      var B = n.getDerivedStateFromProps;
      D = typeof B == "function" || typeof c.getSnapshotBeforeUpdate == "function", b = t.pendingProps !== b, D || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (b || M !== p) && l0(
        t,
        c,
        s,
        p
      ), ya = !1;
      var E = t.memoizedState;
      c.state = E, el(t, s, c, o), Is(), M = t.memoizedState, b || E !== M || ya ? (typeof B == "function" && (Eu(
        t,
        n,
        B,
        s
      ), M = t.memoizedState), (S = ya || s0(
        t,
        n,
        S,
        s,
        E,
        M,
        p
      )) ? (D || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount()), typeof c.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof c.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = s, t.memoizedState = M), c.props = s, c.state = M, c.context = p, s = S) : (typeof c.componentDidMount == "function" && (t.flags |= 4194308), s = !1);
    } else {
      c = t.stateNode, su(e, t), p = t.memoizedProps, D = li(n, p), c.props = D, B = t.pendingProps, E = c.context, M = n.contextType, S = Vi, typeof M == "object" && M !== null && (S = ht(M)), b = n.getDerivedStateFromProps, (M = typeof b == "function" || typeof c.getSnapshotBeforeUpdate == "function") || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (p !== B || E !== S) && l0(
        t,
        c,
        s,
        S
      ), ya = !1, E = t.memoizedState, c.state = E, el(t, s, c, o), Is();
      var R = t.memoizedState;
      p !== B || E !== R || ya || e !== null && e.dependencies !== null && Nr(e.dependencies) ? (typeof b == "function" && (Eu(
        t,
        n,
        b,
        s
      ), R = t.memoizedState), (D = ya || s0(
        t,
        n,
        D,
        s,
        E,
        R,
        S
      ) || e !== null && e.dependencies !== null && Nr(e.dependencies)) ? (M || typeof c.UNSAFE_componentWillUpdate != "function" && typeof c.componentWillUpdate != "function" || (typeof c.componentWillUpdate == "function" && c.componentWillUpdate(s, R, S), typeof c.UNSAFE_componentWillUpdate == "function" && c.UNSAFE_componentWillUpdate(
        s,
        R,
        S
      )), typeof c.componentDidUpdate == "function" && (t.flags |= 4), typeof c.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof c.componentDidUpdate != "function" || p === e.memoizedProps && E === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || p === e.memoizedProps && E === e.memoizedState || (t.flags |= 1024), t.memoizedProps = s, t.memoizedState = R), c.props = s, c.state = R, c.context = S, s = D) : (typeof c.componentDidUpdate != "function" || p === e.memoizedProps && E === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || p === e.memoizedProps && E === e.memoizedState || (t.flags |= 1024), s = !1);
    }
    return c = s, Zi(e, t), s = (t.flags & 128) !== 0, c || s ? (c = t.stateNode, n = s && typeof n.getDerivedStateFromError != "function" ? null : c.render(), t.flags |= 1, e !== null && s ? (t.child = ii(
      t,
      e.child,
      null,
      o
    ), t.child = ii(
      t,
      null,
      n,
      o
    )) : nt(e, t, n, o), t.memoizedState = c.state, e = t.child) : e = ea(
      e,
      t,
      o
    ), e;
  }
  function w0(e, t, n, s) {
    return Ja(), t.flags |= 256, nt(e, t, n, s), t.child;
  }
  var Ou = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function Ru(e) {
    return { baseLanes: e, cachePool: up() };
  }
  function Du(e, t, n) {
    return e = e !== null ? e.childLanes & ~n : 0, t && (e |= Yt), e;
  }
  function S0(e, t, n) {
    var s = t.pendingProps, o = !1, c = (t.flags & 128) !== 0, p;
    if ((p = c) || (p = e !== null && e.memoizedState === null ? !1 : (pt.current & 2) !== 0), p && (o = !0, t.flags &= -129), p = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (be) {
        if (o ? Sa(t) : Ta(), (e = Ye) ? (e = Xg(
          e,
          Wt
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: ha !== null ? { id: kn, overflow: An } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = tp(e), n.return = t, t.child = n, lt = t, Ye = null)) : e = null, e === null) throw pa(t);
        return Df(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return c = s.children, s = s.fallback, o ? (Ta(), o = t.mode, c = $r(
        { mode: "hidden", children: c },
        o
      ), s = Pa(
        s,
        o,
        n,
        null
      ), c.return = t, s.return = t, c.sibling = s, t.child = c, s = t.child, s.memoizedState = Ru(n), s.childLanes = Du(
        e,
        p,
        n
      ), t.memoizedState = Ou, sl(null, s)) : (Sa(t), Vu(t, c));
    }
    var b = e.memoizedState;
    if (b !== null) {
      var S = b.dehydrated;
      if (S !== null)
        return d2(
          e,
          t,
          c,
          p,
          s,
          S,
          b,
          n
        );
    }
    return o ? (Ta(), o = s.fallback, c = t.mode, b = e.child, S = b.sibling, s = Qn(b, {
      mode: "hidden",
      children: s.children
    }), s.subtreeFlags = b.subtreeFlags & 1206910976, S !== null ? o = Qn(S, o) : (o = Pa(
      o,
      c,
      n,
      null
    ), o.flags |= 2), o.return = t, s.return = t, s.sibling = o, t.child = s, sl(null, s), s = t.child, o = e.child.memoizedState, o === null ? o = Ru(n) : (c = o.cachePool, c !== null ? (b = Fe._currentValue, c = c.parent !== b ? { parent: b, pool: b } : c) : c = up(), o = {
      baseLanes: o.baseLanes | n,
      cachePool: c
    }), s.memoizedState = o, s.childLanes = Du(
      e,
      p,
      n
    ), t.memoizedState = Ou, sl(e.child, s)) : (Sa(t), n = e.child, e = n.sibling, n = Qn(n, {
      mode: "visible",
      children: s.children
    }), n.return = t, n.sibling = null, e !== null && (p = t.deletions, p === null ? (t.deletions = [e], t.flags |= 16) : p.push(e)), t.child = n, t.memoizedState = null, n);
  }
  function Vu(e, t) {
    return t = $r(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function $r(e, t) {
    return e = Et(22, e, null, t), e.lanes = 0, e;
  }
  function Zr(e, t, n) {
    return ii(t, e.child, null, n), e = Vu(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function d2(e, t, n, s, o, c, p, b) {
    if (n)
      return t.flags & 256 ? (Sa(t), t.flags &= -257, Zr(
        e,
        t,
        b
      )) : t.memoizedState !== null ? (Ta(), t.child = e.child, t.flags |= 128, null) : (Ta(), c = o.fallback, p = t.mode, o = $r(
        { mode: "visible", children: o.children },
        p
      ), c = Pa(
        c,
        p,
        b,
        null
      ), c.flags |= 2, o.return = t, c.return = t, o.sibling = c, t.child = o, ii(t, e.child, null, b), o = t.child, o.memoizedState = Ru(b), o.childLanes = Du(
        e,
        s,
        b
      ), t.memoizedState = Ou, sl(null, o));
    if (Sa(t), Df(c)) {
      if (s = c.nextSibling && c.nextSibling.dataset, s) var S = s.dgst;
      return s = S, s !== "" && (o = Error(l(419)), o.stack = "", o.digest = s, Ks({ value: o, source: null, stack: null })), Zr(
        e,
        t,
        b
      );
    }
    if (Ie || Wa(e, t, b, !1), s = (b & e.childLanes) !== 0, Ie || s) {
      if (wa.current !== null)
        return Zr(
          e,
          t,
          b
        );
      if (s = Be, s !== null && (o = im(
        s,
        b
      ), o !== 0 && o !== p.retryLane))
        throw p.retryLane = o, Qa(e, o), zt(s, e, o), Cu;
      return Rf(c) || uo(), Zr(
        e,
        t,
        b
      );
    }
    return Rf(c) ? (t.flags |= 192, t.child = e.child, null) : (e = p.treeContext, Ye = en(c.nextSibling), lt = t, be = !0, ma = null, Wt = !1, e !== null && ip(t, e), t = Vu(
      t,
      o.children
    ), t.flags |= 134221824, t);
  }
  function T0(e, t, n) {
    e.lanes |= t;
    var s = e.alternate;
    s !== null && (s.lanes |= t), jr(e.return, t, n);
  }
  function j0(e) {
    for (var t = null; e !== null; ) {
      var n = e.alternate;
      n !== null && Or(n) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function Kr(e, t, n, s, o, c) {
    var p = e.memoizedState;
    p === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: s,
      tail: n,
      tailMode: o,
      treeForkCount: c
    } : (p.isBackwards = t, p.rendering = null, p.renderingStartTime = 0, p.last = s, p.tail = n, p.tailMode = o, p.treeForkCount = c);
  }
  function Uu(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var n = t.sibling;
      t.sibling = e.child, e.child = t, t = n;
    }
  }
  function Lu(e, t, n) {
    var s = t.pendingProps, o = s.revealOrder, c = s.tail;
    s = s.children;
    var p = pt.current;
    if (t.flags & 128)
      return tl(t, p), null;
    var b = (p & 2) !== 0;
    if (b ? (p = p & 1 | 2, t.flags |= 128) : p &= 1, tl(t, p), o === "backwards" && e !== null ? (Uu(e), nt(e, t, s, n), Uu(e)) : nt(e, t, s, n), s = be ? Zs : 0, !b && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && T0(e, n, t);
        else if (e.tag === 19)
          T0(e, n, t);
        else if (e.child !== null) {
          e.child.return = e, e = e.child;
          continue;
        }
        if (e === t) break e;
        for (; e.sibling === null; ) {
          if (e.return === null || e.return === t)
            break e;
          e = e.return;
        }
        e.sibling.return = e.return, e = e.sibling;
      }
    switch (o) {
      case "backwards":
        n = j0(t.child), n === null ? (o = t.child, t.child = null) : (o = n.sibling, n.sibling = null, Uu(t)), Kr(
          t,
          !0,
          o,
          null,
          c,
          s
        );
        break;
      case "unstable_legacy-backwards":
        for (n = null, o = t.child, t.child = null; o !== null; ) {
          if (e = o.alternate, e !== null && Or(e) === null) {
            t.child = o;
            break;
          }
          e = o.sibling, o.sibling = n, n = o, o = e;
        }
        Kr(
          t,
          !0,
          n,
          null,
          c,
          s
        );
        break;
      case "together":
        Kr(
          t,
          !1,
          null,
          null,
          void 0,
          s
        );
        break;
      case "independent":
        t.memoizedState = null;
        break;
      default:
        n = j0(t.child), n === null ? (o = t.child, t.child = null) : (o = n.sibling, n.sibling = null), Kr(
          t,
          !1,
          o,
          n,
          c,
          s
        );
    }
    return t.child;
  }
  function N0(e, t, n) {
    var s = t.pendingProps;
    return ga(t, t.type, s.value), nt(e, t, s.children, n), t.child;
  }
  function ea(e, t, n) {
    if (e !== null && (t.dependencies = e.dependencies), Aa |= t.lanes, (n & t.childLanes) === 0)
      if (e !== null) {
        if (Wa(
          e,
          t,
          n,
          !1
        ), (n & t.childLanes) === 0)
          return null;
      } else return null;
    if (e !== null && t.child !== e.child)
      throw Error(l(153));
    if (t.child !== null) {
      for (e = t.child, n = Qn(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; )
        e = e.sibling, n = n.sibling = Qn(e, e.pendingProps), n.return = t;
      n.sibling = null;
    }
    return t.child;
  }
  function Bu(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && Nr(e)));
  }
  function h2(e, t, n) {
    switch (t.tag) {
      case 3:
        Wl(t, t.stateNode.containerInfo), ga(t, Fe, e.memoizedState.cache), Ja();
        break;
      case 27:
      case 5:
        dc(t);
        break;
      case 4:
        Wl(t, t.stateNode.containerInfo);
        break;
      case 10:
        ga(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, uu(t), null;
        break;
      case 13:
        var s = t.memoizedState;
        if (s !== null) {
          if (s.dehydrated !== null)
            return Sa(t), t.flags |= 128, null;
          s = Wa(
            e,
            t,
            n,
            !1
          );
          var o = t.child.childLanes;
          return s || (n & o) !== 0 ? S0(e, t, n) : (Sa(t), e = ea(
            e,
            t,
            n
          ), e !== null ? e.sibling : null);
        }
        Sa(t);
        break;
      case 19:
        if (t.flags & 128)
          return Lu(
            e,
            t,
            n
          );
        if (o = (e.flags & 128) !== 0, s = (n & t.childLanes) !== 0, s || (Wa(
          e,
          t,
          n,
          !1
        ), s = (n & t.childLanes) !== 0), o) {
          if (s)
            return Lu(
              e,
              t,
              n
            );
          t.flags |= 128;
        }
        if (o = t.memoizedState, o !== null && (o.rendering = null, o.tail = null, o.lastEffect = null), tl(t, pt.current), s) break;
        return null;
      case 22:
        return t.lanes = 0, g0(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        ga(t, Fe, e.memoizedState.cache);
    }
    return ea(e, t, n);
  }
  function k0(e, t, n) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        Ie = !0;
      else {
        if (!Bu(e, n) && (t.flags & 128) === 0)
          return Ie = !1, h2(
            e,
            t,
            n
          );
        Ie = (e.flags & 131072) !== 0;
      }
    else
      Ie = !1, be && (t.flags & 1048576) !== 0 && ap(t, Zs, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var s = t.pendingProps;
          if (e = ni(t.elementType), t.type = e, typeof e == "function")
            Zc(e) ? (s = li(e, s), t.tag = 1, t = b0(
              null,
              t,
              e,
              s,
              n
            )) : (t.tag = 0, t = zu(
              null,
              t,
              e,
              s,
              n
            ));
          else {
            if (e != null) {
              var o = e.$$typeof;
              if (o === P) {
                t.tag = 11, t = h0(
                  null,
                  t,
                  e,
                  s,
                  n
                );
                break e;
              } else if (o === pe) {
                t.tag = 14, t = m0(
                  null,
                  t,
                  e,
                  s,
                  n
                );
                break e;
              } else if (o === Ae) {
                t.tag = 10, t.type = e, t = N0(
                  null,
                  t,
                  n
                );
                break e;
              }
            }
            throw t = _e(e) || e, Error(l(306, t, ""));
          }
        }
        return t;
      case 0:
        return zu(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 1:
        return s = t.type, o = li(
          s,
          t.pendingProps
        ), b0(
          e,
          t,
          s,
          o,
          n
        );
      case 3:
        e: {
          if (Wl(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(l(387));
          s = t.pendingProps;
          var c = t.memoizedState;
          o = c.element, su(e, t), el(t, s, null, n);
          var p = t.memoizedState;
          if (s = p.cache, ga(t, Fe, s), s !== c.cache && Ic(
            t,
            [Fe],
            n,
            !0
          ), Is(), s = p.element, c.isDehydrated)
            if (c = {
              element: s,
              isDehydrated: !1,
              cache: p.cache
            }, t.updateQueue.baseState = c, t.memoizedState = c, t.flags & 256) {
              t = w0(
                e,
                t,
                s,
                n
              );
              break e;
            } else if (s !== o) {
              o = Pt(
                Error(l(424)),
                t
              ), Ks(o), t = w0(
                e,
                t,
                s,
                n
              );
              break e;
            } else
              for (e = t.stateNode.containerInfo, e.nodeType === 9 ? e = e.body : e = e.nodeName === "HTML" ? e.ownerDocument.body : e, Ye = en(e.firstChild), lt = t, be = !0, ma = null, Wt = !0, n = gp(
                t,
                null,
                s,
                n
              ), t.child = n; n; )
                n.flags = n.flags & -3 | 134221824, n = n.sibling;
          else {
            if (Ja(), s === o) {
              t = ea(
                e,
                t,
                n
              );
              break e;
            }
            nt(e, t, s, n);
          }
          t = t.child;
        }
        return t;
      case 26:
        return Zi(e, t), e === null ? (n = Fg(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = n : be || (t.stateNode = Mg(
          t.type,
          t.pendingProps,
          oa.current,
          t
        )) : t.memoizedState = Fg(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return dc(t), e === null && be && (s = t.stateNode = Kg(
          t.type,
          t.pendingProps,
          oa.current
        ), lt = t, Wt = !0, o = Ye, Ca(t.type) ? (Vf = o, Ye = en(s.firstChild)) : Ye = o), nt(
          e,
          t,
          t.pendingProps.children,
          n
        ), Zi(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && be && ((o = s = Ye) && (s = rS(
          s,
          t.type,
          t.pendingProps,
          Wt
        ), s !== null ? (t.stateNode = s, lt = t, Ye = en(s.firstChild), Wt = !1, o = !0) : o = !1), o || pa(t)), dc(t), o = t.type, c = t.pendingProps, p = e !== null ? e.memoizedProps : null, s = c.children, Af(o, c) ? s = null : p !== null && Af(o, p) && (t.flags |= 32), t.memoizedState !== null && (o = hu(
          e,
          t,
          n2,
          null,
          null,
          n
        ), us._currentValue = o), Zi(e, t), nt(e, t, s, n), t.child;
      case 6:
        return e === null && be && ((e = n = Ye) && (n = oS(
          n,
          t.pendingProps,
          Wt
        ), n !== null ? (t.stateNode = n, lt = t, Ye = null, e = !0) : e = !1), e || pa(t)), null;
      case 13:
        return S0(e, t, n);
      case 4:
        return Wl(
          t,
          t.stateNode.containerInfo
        ), s = t.pendingProps, e === null ? t.child = ii(
          t,
          null,
          s,
          n
        ) : nt(e, t, s, n), t.child;
      case 11:
        return h0(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 7:
        return s = t.pendingProps, Zi(e, t), nt(e, t, s, n), t.child;
      case 8:
        return nt(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 12:
        return nt(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 10:
        return N0(e, t, n);
      case 9:
        return o = t.type._context, s = t.pendingProps.children, Ia(t), o = ht(o), s = s(o), t.flags |= 1, nt(e, t, s, n), t.child;
      case 14:
        return m0(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 15:
        return p0(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 19:
        return Lu(e, t, n);
      case 31:
        return f2(e, t, n);
      case 22:
        return g0(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        return Ia(t), s = ht(Fe), e === null ? (o = nu(), o === null && (o = Be, c = eu(), o.pooledCache = c, c.refCount++, c !== null && (o.pooledCacheLanes |= n), o = c), t.memoizedState = { parent: s, cache: o }, iu(t), ga(t, Fe, o)) : ((e.lanes & n) !== 0 && (su(e, t), el(t, null, null, n), Is()), o = e.memoizedState, c = t.memoizedState, o.parent !== s ? (o = { parent: s, cache: s }, t.memoizedState = o, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = o), ga(t, Fe, s)) : (s = c.cache, ga(t, Fe, s), s !== o.cache && Ic(
          t,
          [Fe],
          n,
          !0
        ))), nt(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 30:
        return t.stateNode === null && (t.stateNode = {
          autoName: null,
          paired: null,
          clones: null,
          ref: null
        }), s = t.pendingProps, s.name != null && s.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : be && Sr(t), e !== null && e.memoizedProps.name !== s.name ? t.flags |= 4194816 : Zi(e, t), nt(e, t, s.children, n), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(l(156, t.tag));
  }
  function ta(e) {
    e.flags |= 4;
  }
  function Hu(e, t, n, s, o) {
    var c;
    if ((c = (e.mode & 32) !== 0) && (c = n === null ? tv(t, s) : tv(t, s) && (s.src !== n.src || s.srcSet !== n.srcSet)), c) {
      if (e.flags |= 16777216, (o & 335544128) === o)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (rg()) e.flags |= 8192;
        else
          throw ai = _r, au;
    } else e.flags &= -16777217;
  }
  function A0(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !nv(t))
      if (rg()) e.flags |= 8192;
      else
        throw ai = _r, au;
  }
  function Qr(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? tm() : 536870912, e.lanes |= t, Fi |= t);
  }
  function ll(e, t) {
    if (!be)
      switch (e.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var n = e.tail, s = null; n !== null; )
            n.alternate !== null && (s = n), n = n.sibling;
          s === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : s.sibling = null;
          break;
        default:
          for (t = e.tail, n = null; t !== null; )
            t.alternate !== null && (n = t), t = t.sibling;
          n === null ? e.tail = null : n.sibling = null;
      }
  }
  function Ge(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, n = 0, s = 0;
    if (t)
      for (var o = e.child; o !== null; )
        n |= o.lanes | o.childLanes, s |= o.subtreeFlags & 1206910976, s |= o.flags & 1206910976, o.return = e, o = o.sibling;
    else
      for (o = e.child; o !== null; )
        n |= o.lanes | o.childLanes, s |= o.subtreeFlags, s |= o.flags, o.return = e, o = o.sibling;
    return e.subtreeFlags |= s, e.childLanes = n, t;
  }
  function m2(e, t, n) {
    var s = t.pendingProps;
    switch (Pc(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return Ge(t), null;
      case 1:
        return Ge(t), null;
      case 3:
        return n = t.stateNode, s = null, e !== null && (s = e.memoizedState.cache), t.memoizedState.cache !== s && (t.flags |= 2048), Fn(Fe), Ti(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (Bi(t) ? ta(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, Fc())), Ge(t), null;
      case 26:
        var o = t.type, c = t.memoizedState;
        return e === null ? (ta(t), c !== null ? (Ge(t), A0(t, c)) : (Ge(t), Hu(
          t,
          o,
          null,
          s,
          n
        ))) : c ? c !== e.memoizedState ? (ta(t), Ge(t), A0(t, c)) : (Ge(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== s && ta(t), Ge(t), Hu(
          t,
          o,
          e,
          s,
          n
        )), null;
      case 27:
        if (Il(t), n = oa.current, o = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== s && ta(t);
        else {
          if (!s) {
            if (t.stateNode === null)
              throw Error(l(166));
            return Ge(t), t.subtreeFlags &= -33554433, null;
          }
          e = jn.current, Bi(t) ? sp(t) : (e = Kg(o, s, n), t.stateNode = e, ta(t));
        }
        return Ge(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (Il(t), o = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== s && ta(t);
        else {
          if (!s) {
            if (t.stateNode === null)
              throw Error(l(166));
            return Ge(t), t.subtreeFlags &= -33554433, null;
          }
          if (c = jn.current, Bi(t))
            sp(t);
          else {
            var p = vl(
              oa.current
            );
            switch (c) {
              case 1:
                c = p.createElementNS(
                  "http://www.w3.org/2000/svg",
                  o
                );
                break;
              case 2:
                c = p.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  o
                );
                break;
              default:
                switch (o) {
                  case "svg":
                    c = p.createElementNS(
                      "http://www.w3.org/2000/svg",
                      o
                    );
                    break;
                  case "math":
                    c = p.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      o
                    );
                    break;
                  case "script":
                    c = p.createElement("div"), c.innerHTML = "<script><\/script>", c = c.removeChild(
                      c.firstChild
                    );
                    break;
                  case "select":
                    c = typeof s.is == "string" ? p.createElement("select", {
                      is: s.is
                    }) : p.createElement("select"), s.multiple ? c.multiple = !0 : s.size && (c.size = s.size);
                    break;
                  default:
                    c = typeof s.is == "string" ? p.createElement(o, { is: s.is }) : p.createElement(o);
                }
            }
            c[dt] = t, c[At] = s;
            e: for (p = t.child; p !== null; ) {
              if (p.tag === 5 || p.tag === 6)
                c.appendChild(p.stateNode);
              else if (p.tag !== 4 && p.tag !== 27 && p.child !== null) {
                p.child.return = p, p = p.child;
                continue;
              }
              if (p === t) break e;
              for (; p.sibling === null; ) {
                if (p.return === null || p.return === t)
                  break e;
                p = p.return;
              }
              p.sibling.return = p.return, p = p.sibling;
            }
            t.stateNode = c;
            e: switch (vt(c, o, s), o) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                s = !!s.autoFocus;
                break e;
              case "img":
                s = !0;
                break e;
              default:
                s = !1;
            }
            s && ta(t);
          }
        }
        return Ge(t), t.subtreeFlags &= -33554433, Hu(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          n
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== s && ta(t);
        else {
          if (typeof s != "string" && t.stateNode === null)
            throw Error(l(166));
          if (e = oa.current, Bi(t)) {
            if (e = t.stateNode, n = t.memoizedProps, s = null, o = lt, o !== null)
              switch (o.tag) {
                case 27:
                case 5:
                  s = o.memoizedProps;
              }
            e[dt] = t, e = !!(e.nodeValue === n || s !== null && s.suppressHydrationWarning === !0 || kg(e.nodeValue, n)), e || pa(t, !0);
          } else
            e = vl(e).createTextNode(
              s
            ), e[dt] = t, t.stateNode = e;
        }
        return Ge(t), null;
      case 31:
        if (n = t.memoizedState, e === null || e.memoizedState !== null) {
          if (s = Bi(t), n !== null) {
            if (e === null) {
              if (!s) throw Error(l(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(l(557));
              e[dt] = t;
            } else
              Ja(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Ge(t), e = !1;
          } else
            n = Fc(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
          if (!e)
            return t.flags & 256 ? (Bt(t), t) : (Bt(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(l(558));
        }
        return Ge(t), null;
      case 13:
        if (s = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (o = Bi(t), s !== null && s.dehydrated !== null) {
            if (e === null) {
              if (!o) throw Error(l(318));
              if (o = t.memoizedState, o = o !== null ? o.dehydrated : null, !o) throw Error(l(317));
              o[dt] = t;
            } else
              Ja(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Ge(t), o = !1;
          } else
            o = Fc(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = o), o = !0;
          if (!o)
            return t.flags & 256 ? (Bt(t), t) : (Bt(t), null);
        }
        return Bt(t), (t.flags & 128) !== 0 ? (t.lanes = n, t) : (n = s !== null, e = e !== null && e.memoizedState !== null, n && (s = t.child, o = null, s.alternate !== null && s.alternate.memoizedState !== null && s.alternate.memoizedState.cachePool !== null && (o = s.alternate.memoizedState.cachePool.pool), c = null, s.memoizedState !== null && s.memoizedState.cachePool !== null && (c = s.memoizedState.cachePool.pool), c !== o && (s.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), Qr(t, t.updateQueue), Ge(t), null);
      case 4:
        return Ti(), e === null && Sf(t.stateNode.containerInfo), t.flags |= 67108864, Ge(t), null;
      case 10:
        return Fn(t.type), Ge(t), null;
      case 19:
        if (fu(t), s = t.memoizedState, s === null) return Ge(t), null;
        if (o = (t.flags & 128) !== 0, c = s.rendering, c === null)
          if (o) ll(s, !1);
          else {
            if (Ke !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (c = Or(e), c !== null) {
                  for (t.flags |= 128, ll(s, !1), e = c.updateQueue, t.updateQueue = e, Qr(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null; )
                    ep(n, e), n = n.sibling;
                  return tl(
                    t,
                    pt.current & 1 | 2
                  ), be && Pn(t, s.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            s.tail !== null && Rt() > lo && (t.flags |= 128, o = !0, ll(s, !1), t.lanes = 4194304);
          }
        else {
          if (!o)
            if (e = Or(c), e !== null) {
              if (t.flags |= 128, o = !0, e = e.updateQueue, t.updateQueue = e, Qr(t, e), ll(s, !0), s.tail === null && s.tailMode !== "collapsed" && s.tailMode !== "visible" && !c.alternate && !be)
                return Ge(t), null;
            } else
              2 * Rt() - s.renderingStartTime > lo && n !== 536870912 && (t.flags |= 128, o = !0, ll(s, !1), t.lanes = 4194304);
          s.isBackwards ? (c.sibling = t.child, t.child = c) : (e = s.last, e !== null ? e.sibling = c : t.child = c, s.last = c);
        }
        if (s.tail !== null) {
          e = s.tail;
          e: {
            for (n = e; n !== null; ) {
              if (n.alternate !== null) {
                n = !1;
                break e;
              }
              n = n.sibling;
            }
            n = !0;
          }
          return s.rendering = e, s.tail = e.sibling, s.renderingStartTime = Rt(), e.sibling = null, c = pt.current, c = o ? c & 1 | 2 : c & 1, s.tailMode === "visible" || s.tailMode === "collapsed" || !n || be ? tl(t, c) : (n = c, qe(mt, t), qe(pt, n), xt === null && (xt = t)), be && Pn(t, s.treeForkCount), e;
        }
        return Ge(t), null;
      case 22:
      case 23:
        return Bt(t), cu(), s = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== s && (t.flags |= 8192) : s && (t.flags |= 8192), s ? (n & 536870912) !== 0 && (t.flags & 128) === 0 && (Ge(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : Ge(t), n = t.updateQueue, n !== null && Qr(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), s = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (s = t.memoizedState.cachePool.pool), s !== n && (t.flags |= 2048), e !== null && ft(ti), null;
      case 24:
        return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), Fn(Fe), Ge(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, Ge(t), null;
    }
    throw Error(l(156, t.tag));
  }
  function p2(e, t) {
    switch (Pc(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return Fn(Fe), Ti(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return Il(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (Bt(t), t.alternate === null)
            throw Error(l(340));
          Ja();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (Bt(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(l(340));
          Ja();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return fu(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return Ti(), null;
      case 10:
        return Fn(t.type), null;
      case 22:
      case 23:
        return Bt(t), cu(), e !== null && ft(ti), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return Fn(Fe), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function E0(e, t) {
    switch (Pc(t), t.tag) {
      case 3:
        Fn(Fe), Ti();
        break;
      case 26:
      case 27:
      case 5:
        Il(t);
        break;
      case 4:
        Ti();
        break;
      case 31:
        t.memoizedState !== null && Bt(t);
        break;
      case 13:
        Bt(t);
        break;
      case 19:
        fu(t);
        break;
      case 10:
        Fn(t.type);
        break;
      case 22:
      case 23:
        Bt(t), cu(), e !== null && ft(ti);
        break;
      case 24:
        Fn(Fe);
    }
  }
  function rl(e, t) {
    try {
      var n = t.updateQueue, s = n !== null ? n.lastEffect : null;
      if (s !== null) {
        var o = s.next;
        n = o;
        do {
          if ((n.tag & e) === e) {
            s = void 0;
            var c = n.create, p = n.inst;
            s = c(), p.destroy = s;
          }
          n = n.next;
        } while (n !== o);
      }
    } catch (b) {
      De(t, t.return, b);
    }
  }
  function ja(e, t, n) {
    try {
      var s = t.updateQueue, o = s !== null ? s.lastEffect : null;
      if (o !== null) {
        var c = o.next;
        s = c;
        do {
          if ((s.tag & e) === e) {
            var p = s.inst, b = p.destroy;
            if (b !== void 0) {
              p.destroy = void 0, o = t;
              var S = n, M = b;
              try {
                M();
              } catch (D) {
                De(
                  o,
                  S,
                  D
                );
              }
            }
          }
          s = s.next;
        } while (s !== c);
      }
    } catch (D) {
      De(t, t.return, D);
    }
  }
  function _0(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var n = e.stateNode;
      try {
        yp(t, n);
      } catch (s) {
        De(e, e.return, s);
      }
    }
  }
  function M0(e, t, n) {
    n.props = li(
      e.type,
      e.memoizedProps
    ), n.state = e.memoizedState;
    try {
      n.componentWillUnmount();
    } catch (s) {
      De(e, t, s);
    }
  }
  function En(e, t) {
    try {
      var n = e.ref;
      if (n !== null) {
        switch (e.tag) {
          case 26:
          case 27:
          case 5:
            var s = e.stateNode;
            break;
          case 30:
            var o = e.stateNode, c = Zn(e.memoizedProps, o);
            (o.ref === null || o.ref.name !== c) && (o.ref = Ug(c)), s = o.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var p = new Xt(e);
              g(
                e.child,
                !1,
                sS,
                p,
                void 0,
                void 0
              ), e.stateNode = p;
            }
            s = e.stateNode;
            break;
          default:
            s = e.stateNode;
        }
        typeof n == "function" ? e.refCleanup = n(s) : n.current = s;
      }
    } catch (b) {
      De(e, t, b);
    }
  }
  function gt(e, t) {
    var n = e.ref, s = e.refCleanup;
    if (n !== null)
      if (typeof s == "function")
        try {
          s();
        } catch (o) {
          De(e, t, o);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof n == "function")
        try {
          n(null);
        } catch (o) {
          De(e, t, o);
        }
      else n.current = null;
  }
  function Pr(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var n = 0; n < t.length; n++)
        Gg(
          e.stateNode,
          t[n]
        );
  }
  function C0(e) {
    for (var t = e.return; t !== null && (Yu(t) && Gg(e.stateNode, t.stateNode), !qu(t)); )
      t = t.return;
  }
  function ol(e) {
    for (var t = e.return; t !== null && (Yu(t) && lS(e.stateNode, t.stateNode), !qu(t)); )
      t = t.return;
  }
  function qu(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function Yu(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function Gu(e) {
    var t = e.type, n = e.memoizedProps, s = e.stateNode;
    try {
      e: switch (t) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          n.autoFocus && s.focus();
          break e;
        case "img":
          n.src ? s.src = n.src : n.srcSet && (s.srcset = n.srcSet);
      }
    } catch (o) {
      De(e, e.return, o);
    }
  }
  function Xu(e, t, n) {
    try {
      var s = e.stateNode;
      q2(s, e.type, n, t), s[At] = t;
    } catch (o) {
      De(e, e.return, o);
    }
  }
  function z0(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Ca(e.type) || e.tag === 4;
  }
  function $u(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || z0(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && Ca(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function Zu(e, t, n, s) {
    var o = e.tag;
    if (o === 5 || o === 6)
      o = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(o, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(o), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = Nn)), Pr(e, s), Me = !0;
    else if (o !== 4 && (o === 27 && (Pr(e, s), s = null, Ca(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null))
      for (Zu(
        e,
        t,
        n,
        s
      ), e = e.sibling; e !== null; )
        Zu(
          e,
          t,
          n,
          s
        ), e = e.sibling;
  }
  function Jr(e, t, n, s) {
    var o = e.tag;
    if (o === 5 || o === 6)
      o = e.stateNode, t ? n.insertBefore(o, t) : n.appendChild(o), Pr(e, s), Me = !0;
    else if (o !== 4 && (o === 27 && (Pr(e, s), s = null, Ca(e.type) && (n = e.stateNode)), e = e.child, e !== null))
      for (Jr(
        e,
        t,
        n,
        s
      ), e = e.sibling; e !== null; )
        Jr(
          e,
          t,
          n,
          s
        ), e = e.sibling;
  }
  function O0(e) {
    var t = e.stateNode, n = e.memoizedProps;
    try {
      for (var s = e.type, o = t.attributes; o.length; )
        t.removeAttributeNode(o[0]);
      vt(t, s, n), t[dt] = e, t[At] = n;
    } catch (c) {
      De(e, e.return, c);
    }
  }
  var Fr = !1, Ht = null;
  function R0(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (Fr = !0);
  }
  var _n = null;
  function D0() {
    var e = _n;
    return _n = null, e;
  }
  var _t = 0;
  function Ki(e, t, n, s, o) {
    return _t = 0, V0(
      e.child,
      t,
      n,
      s,
      o
    );
  }
  function V0(e, t, n, s, o) {
    for (var c = !1; e !== null; ) {
      if (e.tag === 5) {
        var p = e.stateNode;
        if (s !== null) {
          var b = Mf(p);
          s.push(b), b.view && (c = !0);
        } else
          c || Mf(p).view && (c = !0);
        Fr = !0, Dg(
          p,
          _t === 0 ? t : t + "_" + _t,
          n
        ), _t++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && o || V0(
        e.child,
        t,
        n,
        s,
        o
      ) && (c = !0));
      e = e.sibling;
    }
    return c;
  }
  function Mn(e, t) {
    for (; e !== null; )
      e.tag === 5 ? Vg(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || Mn(
        e.child,
        t
      )), e = e.sibling;
  }
  function Wr(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (Wr(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var t = e.memoizedProps;
          if (t.name == null || t.name === "auto")
            throw Error(l(544));
          var n = t.name;
          t = Kn(t.default, t.share), t !== "none" && (Ki(
            e,
            n,
            t,
            null,
            !1
          ) || Mn(e.child, !1));
        }
        e = e.sibling;
      }
  }
  function Ku(e, t) {
    if (e.tag === 30) {
      var n = e.stateNode, s = e.memoizedProps, o = Zn(s, n), c = Kn(
        s.default,
        n.paired ? s.share : s.enter
      );
      c !== "none" ? Ki(e, o, c, null, !1) ? (Wr(e), n.paired || t || ts(e, s.onEnter)) : Mn(e.child, !1) : Wr(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Ku(e, t), e = e.sibling;
    else Wr(e);
  }
  function Qu(e) {
    if (Ht !== null && Ht.size !== 0) {
      var t = Ht;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var n = e.memoizedProps, s = n.name;
              if (s != null && s !== "auto") {
                var o = t.get(s);
                if (o !== void 0) {
                  var c = Kn(
                    n.default,
                    n.share
                  );
                  if (c !== "none" && (Ki(
                    e,
                    s,
                    c,
                    null,
                    !1
                  ) ? (c = e.stateNode, o.paired = c, c.paired = o, ts(e, n.onShare)) : Mn(e.child, !1)), t.delete(s), t.size === 0) break;
                }
              }
            }
            Qu(e);
          }
          e = e.sibling;
        }
    }
  }
  function Pu(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, n = Zn(t, e.stateNode), s = Ht !== null ? Ht.get(n) : void 0, o = Kn(
        t.default,
        s !== void 0 ? t.share : t.exit
      );
      o !== "none" && (Ki(e, n, o, null, !1) ? s !== void 0 ? (o = e.stateNode, s.paired = o, o.paired = s, Ht.delete(n), ts(e, t.onShare)) : ts(e, t.onExit) : Mn(e.child, !1)), Ht !== null && Qu(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Pu(e), e = e.sibling;
    else
      Ht !== null && Qu(e);
  }
  function U0(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, n = Zn(t, e.stateNode);
        t = Kn(t.default, t.update), e.flags &= -5, t !== "none" && Ki(
          e,
          n,
          t,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && U0(e);
      e = e.sibling;
    }
  }
  function Ju(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, Mn(e.child, !1));
          }
          Ju(e);
        }
        e = e.sibling;
      }
  }
  function Ir(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, Mn(e.child, !1), Ju(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Ir(e), e = e.sibling;
    else Ju(e);
  }
  function L0(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? Mn(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && L0(e), e = e.sibling;
  }
  function Fu(e, t, n, s, o, c, p) {
    for (var b = !1; t !== null; ) {
      if (t.tag === 5) {
        var S = t.stateNode;
        if (c !== null && _t < c.length) {
          var M = c[_t], D = Mf(S);
          (M.view || D.view) && (b = !0);
          var B;
          if (B = (e.flags & 4) === 0)
            if (D.clip) B = !0;
            else {
              B = M.rect;
              var E = D.rect;
              B = B.y !== E.y || B.x !== E.x || B.height !== E.height || B.width !== E.width;
            }
          B && (e.flags |= 4), D.abs ? D = !M.abs : (M = M.rect, D = D.rect, D = M.height !== D.height || M.width !== D.width), D && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && Dg(
          S,
          _t === 0 ? n : n + "_" + _t,
          o
        ), b && (e.flags & 4) !== 0 || (_n === null && (_n = []), _n.push(
          S,
          _t === 0 ? s : s + "_" + _t,
          t.memoizedProps
        )), _t++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && p ? e.flags |= t.flags & 32 : Fu(
        e,
        t.child,
        n,
        s,
        o,
        c,
        p
      ) && (b = !0));
      t = t.sibling;
    }
    return b;
  }
  function B0(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var n = e.memoizedProps, s = e.stateNode, o = Zn(n, s), c = Kn(n.default, n.update), p;
        p = e.memoizedState, e.memoizedState = null, s = e;
        var b = e.child;
        _t = 0, o = Fu(
          s,
          b,
          o,
          o,
          c,
          p,
          !1
        ), (e.flags & 4) !== 0 && o && ts(e, n.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && B0(e);
      e = e.sibling;
    }
  }
  var rt = !1, Oe = !1, Cn = !1, Wu = !1, H0 = typeof WeakSet == "function" ? WeakSet : Set, ot = null, zn = !1, cl = !1, eo = !1, Iu = !1;
  function g2(e, t, n) {
    if (e = e.containerInfo, Nf = fs, e = Xm(e), Bc(e)) {
      if ("selectionStart" in e)
        var s = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          s = (s = e.ownerDocument) && s.defaultView || window;
          var o = s.getSelection && s.getSelection();
          if (o && o.rangeCount !== 0) {
            s = o.anchorNode;
            var c = o.anchorOffset, p = o.focusNode;
            o = o.focusOffset;
            try {
              s.nodeType, p.nodeType;
            } catch {
              s = null;
              break e;
            }
            var b = 0, S = -1, M = -1, D = 0, B = 0, E = e, R = null;
            t: for (; ; ) {
              for (var J; E !== s || c !== 0 && E.nodeType !== 3 || (S = b + c), E !== p || o !== 0 && E.nodeType !== 3 || (M = b + o), E.nodeType === 3 && (b += E.nodeValue.length), (J = E.firstChild) !== null; )
                R = E, E = J;
              for (; ; ) {
                if (E === e) break t;
                if (R === s && ++D === c && (S = b), R === p && ++B === o && (M = b), (J = E.nextSibling) !== null) break;
                E = R, R = E.parentNode;
              }
              E = J;
            }
            s = S === -1 || M === -1 ? null : { start: S, end: M };
          } else s = null;
        }
      s = s || { start: 0, end: 0 };
    } else s = null;
    for (kf = { focusedElem: e, selectionRange: s }, fs = !1, n = (n & 335544064) === n, ot = t, t = n ? 9270 : 1024; ot !== null; ) {
      if (e = ot, n && (s = e.deletions, s !== null))
        for (c = 0; c < s.length; c++)
          n && Pu(s[c]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        n && R0(e), to(n);
      else {
        if (e.tag === 22) {
          if (s = e.alternate, e.memoizedState !== null) {
            s !== null && s.memoizedState === null && n && Pu(s), to(n);
            continue;
          } else if (s !== null && s.memoizedState !== null) {
            n && R0(e), to(n);
            continue;
          }
        }
        s = e.child, (e.subtreeFlags & t) !== 0 && s !== null ? (s.return = e, ot = s) : (n && U0(e), to(n));
      }
    }
    Ht = null;
  }
  function to(e) {
    for (; ot !== null; ) {
      var t = ot, n = e, s = t.alternate, o = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((o & 1024) !== 0 && s !== null) {
            n = void 0, o = s.memoizedProps, s = s.memoizedState;
            var c = t.stateNode;
            try {
              var p = li(
                t.type,
                o
              );
              n = c.getSnapshotBeforeUpdate(
                p,
                s
              ), c.__reactInternalSnapshotBeforeUpdate = n;
            } catch (b) {
              De(t, t.return, b);
            }
          }
          break;
        case 3:
          if ((o & 1024) !== 0) {
            if (s = t.stateNode.containerInfo, n = s.nodeType, n === 9)
              Of(s);
            else if (n === 1)
              switch (s.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  Of(s);
                  break;
                default:
                  s.textContent = "";
              }
          }
          break;
        case 5:
        case 26:
        case 27:
        case 6:
        case 4:
        case 17:
          break;
        case 30:
          n && s !== null && (n = Zn(
            s.memoizedProps,
            s.stateNode
          ), o = t.memoizedProps, o = Kn(o.default, o.update), o !== "none" && Ki(
            s,
            n,
            o,
            s.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((o & 1024) !== 0) throw Error(l(163));
      }
      if (s = t.sibling, s !== null) {
        s.return = t.return, ot = s;
        break;
      }
      ot = t.return;
    }
  }
  function q0(e, t, n) {
    var s = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        On(e, n), s & 4 && rl(5, n);
        break;
      case 1:
        if (On(e, n), s & 4)
          if (e = n.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (p) {
              De(n, n.return, p);
            }
          else {
            var o = li(
              n.type,
              t.memoizedProps
            );
            t = t.memoizedState;
            try {
              e.componentDidUpdate(
                o,
                t,
                e.__reactInternalSnapshotBeforeUpdate
              );
            } catch (p) {
              De(
                n,
                n.return,
                p
              );
            }
          }
        s & 64 && _0(n), s & 512 && En(n, n.return);
        break;
      case 3:
        if (On(e, n), s & 64 && (e = n.updateQueue, e !== null)) {
          if (t = null, n.child !== null)
            switch (n.child.tag) {
              case 27:
              case 5:
                t = n.child.stateNode;
                break;
              case 1:
                t = n.child.stateNode;
            }
          try {
            yp(e, t);
          } catch (p) {
            De(n, n.return, p);
          }
        }
        break;
      case 27:
        t === null && s & 4 && O0(n);
      case 26:
      case 5:
        On(e, n), t === null && s & 4 && Gu(n), s & 512 && En(n, n.return);
        break;
      case 12:
        On(e, n);
        break;
      case 31:
        On(e, n), s & 4 && $0(e, n);
        break;
      case 13:
        On(e, n), s & 4 && Z0(e, n), s & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = E2.bind(
          null,
          n
        ), cS(e, n))));
        break;
      case 22:
        if (s = n.memoizedState !== null || rt, !s) {
          var c = t !== null && t.memoizedState !== null || Oe;
          t = rt, o = Oe, rt = s, (Oe = c) && !o ? (s = 2, (n.subtreeFlags & 8772) !== 0 && (s |= 1), un(
            e,
            n,
            s
          )) : On(e, n), rt = t, Oe = o;
        }
        break;
      case 30:
        On(e, n), s & 512 && En(n, n.return);
        break;
      case 7:
        s & 512 && En(n, n.return);
      default:
        On(e, n);
    }
  }
  function ef(e, t) {
    for (e = e.child; e !== null; )
      Y0(e, t), e = e.sibling;
  }
  function Y0(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var n = e.stateNode;
          if (t) {
            var s = n.style;
            typeof s.setProperty == "function" ? s.setProperty("display", "none", "important") : s.display = "none";
          } else {
            var o = e.stateNode, c = e.memoizedProps.style, p = c != null && c.hasOwnProperty("display") ? c.display : null;
            o.style.display = p == null || typeof p == "boolean" ? "" : ("" + p).trim();
          }
        } catch (S) {
          De(e, e.return, S);
        }
        tf(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, Me = !0;
        } catch (S) {
          De(e, e.return, S);
        }
        break;
      case 18:
        try {
          var b = e.stateNode;
          t ? Rg(b, !0) : Rg(e.stateNode, !1);
        } catch (S) {
          De(e, e.return, S);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && ef(e, t);
        break;
      default:
        ef(e, t);
    }
  }
  function tf(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var n = e, s = t;
          switch (n.tag) {
            case 4:
              Y0(n, s);
              break e;
            case 22:
              n.memoizedState === null && tf(n, s);
              break e;
            default:
              tf(n, s);
          }
        }
        e = e.sibling;
      }
  }
  function G0(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, G0(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && lr(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var Xe = null, Mt = !1;
  function on(e, t, n) {
    for (n = n.child; n !== null; )
      X0(e, t, n), n = n.sibling;
  }
  function X0(e, t, n) {
    if (Dt && typeof Dt.onCommitFiberUnmount == "function")
      try {
        Dt.onCommitFiberUnmount(zs, n);
      } catch {
      }
    switch (n.tag) {
      case 26:
        Oe || gt(n, t), on(
          e,
          t,
          n
        ), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !Oe && (n = n.stateNode, n.parentNode.removeChild(n));
        break;
      case 27:
        Oe || gt(n, t), ol(n);
        var s = Xe, o = Mt;
        Ca(n.type) && (Xe = n.stateNode, Mt = !1), on(
          e,
          t,
          n
        ), Qg(
          n.stateNode,
          n.type,
          n.memoizedProps
        ), Xe = s, Mt = o;
        break;
      case 5:
        Oe || gt(n, t), ol(n);
      case 6:
        if (n.tag === 6 && ol(n), s = Xe, o = Mt, Xe = null, on(
          e,
          t,
          n
        ), Xe = s, Mt = o, Xe !== null)
          if (Mt)
            try {
              (Xe.nodeType === 9 ? Xe.body : Xe.nodeName === "HTML" ? Xe.ownerDocument.body : Xe).removeChild(n.stateNode), Me = !0;
            } catch (c) {
              De(
                n,
                t,
                c
              );
            }
          else
            try {
              Xe.removeChild(n.stateNode), Me = !0;
            } catch (c) {
              De(
                n,
                t,
                c
              );
            }
        break;
      case 18:
        Xe !== null && (Mt ? (e = Xe, Og(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          n.stateNode
        ), ds(e)) : Og(Xe, n.stateNode));
        break;
      case 4:
        s = Xe, o = Mt, Xe = n.stateNode.containerInfo, Mt = !0, on(
          e,
          t,
          n
        ), Xe = s, Mt = o;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        ja(2, n, t), Oe || ja(4, n, t), on(
          e,
          t,
          n
        );
        break;
      case 1:
        Oe || (gt(n, t), s = n.stateNode, typeof s.componentWillUnmount == "function" && M0(
          n,
          t,
          s
        )), on(
          e,
          t,
          n
        );
        break;
      case 21:
        on(
          e,
          t,
          n
        );
        break;
      case 22:
        Oe = (s = Oe) || n.memoizedState !== null, on(
          e,
          t,
          n
        ), Oe = s;
        break;
      case 30:
        gt(n, t), on(
          e,
          t,
          n
        );
        break;
      case 7:
        Oe || gt(n, t), on(
          e,
          t,
          n
        );
        break;
      default:
        on(
          e,
          t,
          n
        );
    }
  }
  function $0(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        ds(e);
      } catch (n) {
        De(t, t.return, n);
      }
    }
  }
  function Z0(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        ds(e);
      } catch (n) {
        De(t, t.return, n);
      }
  }
  function v2(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new H0()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new H0()), t;
      default:
        throw Error(l(435, e.tag));
    }
  }
  function no(e, t) {
    var n = v2(e);
    t.forEach(function(s) {
      if (!n.has(s)) {
        n.add(s);
        var o = _2.bind(null, e, s);
        s.then(o, o);
      }
    });
  }
  function St(e, t, n) {
    var s = t.deletions;
    if (s !== null)
      for (var o = 0; o < s.length; o++) {
        var c = s[o], p = e, b = t, S = b;
        e: for (; S !== null; ) {
          switch (S.tag) {
            case 27:
              if (Ca(S.type)) {
                Xe = S.stateNode, Mt = !1;
                break e;
              }
              break;
            case 5:
              Xe = S.stateNode, Mt = !1;
              break e;
            case 3:
            case 4:
              Xe = S.stateNode.containerInfo, Mt = !0;
              break e;
          }
          S = S.return;
        }
        if (Xe === null) throw Error(l(160));
        X0(p, b, c), Xe = null, Mt = !1, p = c.alternate, p !== null && (p.return = null), c.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        K0(t, e, n), t = t.sibling;
  }
  var cn = null;
  function K0(e, t, n) {
    var s = e.alternate, o = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (o & 4 && (s = e.updateQueue, s = s !== null ? s.events : null, s !== null))
          for (var c = 0; c < s.length; c++) {
            var p = s[c];
            p.ref.impl = p.nextImpl;
          }
        St(t, e, n), Tt(e), o & 4 && (ja(3, e, e.return), rl(3, e), ja(5, e, e.return));
        break;
      case 1:
        St(t, e, n), Tt(e), o & 512 && (Oe || s === null || gt(s, s.return)), o & 64 && rt && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
        break;
      case 26:
        if (c = cn, St(t, e, n), Tt(e), o & 512 && (Oe || s === null || gt(s, s.return)), o & 4)
          if (o = s !== null ? s.memoizedState : null, n = e.memoizedState, s === null)
            if (n === null)
              if (e.stateNode === null)
                if (rt)
                  e.stateNode = Mg(
                    e.type,
                    e.memoizedProps,
                    t.containerInfo,
                    e
                  );
                else {
                  e: {
                    t = e.type, n = e.memoizedProps, o = c.ownerDocument || c;
                    t: switch (t) {
                      case "title":
                        s = o.getElementsByTagName("title")[0], (!s || s[Ds] || s[dt] || s.namespaceURI === "http://www.w3.org/2000/svg" || s.hasAttribute("itemprop")) && (s = o.createElement(t), o.head.insertBefore(
                          s,
                          o.querySelector("head > title")
                        )), vt(s, t, n), s[dt] = e, st(s), t = s;
                        break e;
                      case "link":
                        if (c = ev(
                          "link",
                          "href",
                          o
                        ).get(t + (n.href || ""))) {
                          for (p = 0; p < c.length; p++)
                            if (s = c[p], s.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && s.getAttribute("rel") === (n.rel == null ? null : n.rel) && s.getAttribute("title") === (n.title == null ? null : n.title) && s.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
                              c.splice(p, 1);
                              break t;
                            }
                        }
                        s = o.createElement(t), vt(s, t, n), o.head.appendChild(s);
                        break;
                      case "meta":
                        if (c = ev(
                          "meta",
                          "content",
                          o
                        ).get(t + (n.content || ""))) {
                          for (p = 0; p < c.length; p++)
                            if (s = c[p], s.getAttribute("content") === (n.content == null ? null : "" + n.content) && s.getAttribute("name") === (n.name == null ? null : n.name) && s.getAttribute("property") === (n.property == null ? null : n.property) && s.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && s.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
                              c.splice(p, 1);
                              break t;
                            }
                        }
                        s = o.createElement(t), vt(s, t, n), o.head.appendChild(s);
                        break;
                      default:
                        throw Error(l(468, t));
                    }
                    s[dt] = e, st(s), t = s;
                  }
                  e.stateNode = t;
                }
              else
                rt || Hf(c, e.type, e.stateNode);
            else
              e.stateNode = Ig(
                c,
                n,
                e.memoizedProps
              );
          else
            o !== n ? (o === null ? (t = s.stateNode, t === null || Oe || t.parentNode.removeChild(t)) : o.count--, n === null ? rt || Hf(c, e.type, e.stateNode) : Ig(c, n, e.memoizedProps)) : n === null && e.stateNode !== null && Xu(
              e,
              e.memoizedProps,
              s.memoizedProps
            );
        break;
      case 27:
        St(t, e, n), Tt(e), o & 512 && (Oe || s === null || gt(s, s.return)), s !== null && o & 4 && Xu(
          e,
          e.memoizedProps,
          s.memoizedProps
        );
        break;
      case 5:
        if (c = Cn, Cn = !1, St(t, e, n), Cn = c, Tt(e), o & 512 && (Oe || s === null || gt(s, s.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            _i(t, ""), Me = !0;
          } catch (D) {
            De(e, e.return, D);
          }
        }
        o & 4 && e.stateNode != null && (t = e.memoizedProps, Xu(
          e,
          t,
          s !== null ? s.memoizedProps : t
        )), o & 1024 && (Wu = !0);
        break;
      case 6:
        if (St(t, e, n), Tt(e), o & 4) {
          if (e.stateNode === null)
            throw Error(l(162));
          t = e.memoizedProps, n = e.stateNode;
          try {
            n.nodeValue = t, Me = !0;
          } catch (D) {
            De(e, e.return, D);
          }
        }
        break;
      case 3:
        if (Me = !1, yo = null, c = cn, cn = yl(t.containerInfo), St(t, e, n), cn = c, Tt(e), o & 4 && s !== null && s.memoizedState.isDehydrated)
          try {
            ds(t.containerInfo);
          } catch (D) {
            De(e, e.return, D);
          }
        Wu && (Wu = !1, Q0(e)), Me = !1;
        break;
      case 4:
        o = Cn, Cn = rt, s = mm(), c = cn, cn = yl(
          e.stateNode.containerInfo
        ), St(t, e, n), Tt(e), cn = c, Me && cl && (eo = !0), Me = s, Cn = o;
        break;
      case 12:
        St(t, e, n), Tt(e);
        break;
      case 31:
        St(t, e, n), Tt(e), o & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, no(e, t)));
        break;
      case 13:
        St(t, e, n), Tt(e), e.child.flags & 8192 && e.memoizedState !== null != (s !== null && s.memoizedState !== null) && (so = Rt()), o & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, no(e, t)));
        break;
      case 22:
        c = e.memoizedState !== null, p = s !== null && s.memoizedState !== null;
        var b = rt, S = Oe, M = Cn;
        rt = b || c, Cn = M || c, Oe = S || p, St(t, e, n), Oe = S, Cn = M, rt = b, Tt(e), o & 8192 && (t = e.stateNode, t._visibility = c ? t._visibility & -2 : t._visibility | 1, !c || s === null || p || rt || Oe || (t = p || Oe, n = rt, s = Oe, rt = c || rt, Oe = t, Na(e, 2), rt = n, Oe = s), !c && Cn || ef(e, c)), o & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, no(e, n))));
        break;
      case 19:
        St(t, e, n), Tt(e), o & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, no(e, t)));
        break;
      case 30:
        o & 512 && (Oe || s === null || gt(s, s.return)), o = mm(), c = cl, p = (n & 335544064) === n, b = e.memoizedProps, cl = p && Kn(
          b.default,
          b.update
        ) !== "none", St(t, e, n), Tt(e), p && s !== null && Me && (e.flags |= 4), cl = c, Me = o;
        break;
      case 21:
        break;
      case 7:
        o & 512 && (Oe || s === null || gt(s, s.return)), s && s.stateNode !== null && (s.stateNode._fragmentFiber = e);
      default:
        St(t, e, n), Tt(e);
    }
  }
  function Tt(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var n, s = e.return; s !== null; ) {
          if (z0(s)) {
            n = s;
            break;
          }
          s = s.return;
        }
        s = null;
        for (var o = e.return; o !== null; ) {
          if (Yu(o)) {
            var c = o.stateNode;
            s === null ? s = [c] : s.push(c);
          }
          if (qu(o)) break;
          o = o.return;
        }
        var p = s;
        if (n == null) throw Error(l(160));
        switch (n.tag) {
          case 27:
            var b = n.stateNode, S = $u(e);
            Jr(
              e,
              S,
              b,
              p
            );
            break;
          case 5:
            var M = n.stateNode;
            n.flags & 32 && (_i(M, ""), n.flags &= -33);
            var D = $u(e);
            Jr(
              e,
              D,
              M,
              p
            );
            break;
          case 3:
          case 4:
            var B = n.stateNode.containerInfo, E = $u(e);
            Zu(
              e,
              E,
              B,
              p
            );
            break;
          default:
            throw Error(l(161));
        }
      } catch (R) {
        De(e, e.return, R);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function Q0(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        Q0(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, fs = !0, t.reset(), fs = !1), e = e.sibling;
      }
  }
  function Qi(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        P0(t, e), t = t.sibling;
    else B0(t);
  }
  function P0(e, t) {
    var n = e.alternate;
    if (n === null) Ku(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (Iu = zn = !1, D0(), Qi(t, e), !zn && !eo) {
            if (e = _n, e !== null)
              for (var s = 0; s < e.length; s += 3) {
                n = e[s];
                var o = e[s + 1];
                Vg(n, e[s + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(" + o + ")"
                  }
                );
              }
            e = t.containerInfo, e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate(
              { opacity: [0, 0], pointerEvents: ["none", "none"] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition-group(root)"
              }
            ), e.animate(
              { width: [0, 0], height: [0, 0] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition"
              }
            )), Iu = !0;
          }
          _n = null;
          break;
        case 5:
          Qi(t, e);
          break;
        case 4:
          s = zn, zn = !1, Qi(t, e), zn && (eo = !0), zn = s;
          break;
        case 22:
          e.memoizedState === null && (n.memoizedState !== null ? Ku(e, !1) : Qi(t, e));
          break;
        case 30:
          s = zn, o = D0(), zn = !1, Qi(t, e), zn && (e.flags |= 4);
          var c = e.memoizedProps, p = e.stateNode;
          t = Zn(c, p), p = Zn(n.memoizedProps, p);
          var b = Kn(c.default, c.update);
          b === "none" ? t = !1 : (c = n.memoizedState, n.memoizedState = null, n = e.child, _t = 0, t = Fu(
            e,
            n,
            t,
            p,
            b,
            c,
            !0
          ), _t !== (c === null ? 0 : c.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (ts(
            e,
            e.memoizedProps.onUpdate
          ), _n = o) : o !== null && (o.push.apply(o, _n), _n = o), zn = (e.flags & 32) !== 0 ? !0 : s;
          break;
        default:
          Qi(t, e);
      }
  }
  function On(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        q0(e, t.alternate, t), t = t.sibling;
  }
  function Na(e, t) {
    for (e = e.child; e !== null; ) {
      var n = e, s = t;
      switch (n.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          ja(4, n, n.return), Na(
            n,
            s
          );
          break;
        case 1:
          gt(n, n.return);
          var o = n.stateNode;
          typeof o.componentWillUnmount == "function" && M0(
            n,
            n.return,
            o
          ), Na(
            n,
            s
          );
          break;
        case 27:
          (s & 2) !== 0 && Qg(
            n.stateNode,
            n.type,
            n.memoizedProps
          );
        case 5:
          gt(n, n.return), n.tag !== 5 && n.tag !== 27 || ol(n), Na(
            n,
            s
          );
          break;
        case 6:
          ol(n);
          break;
        case 26:
          gt(n, n.return), o = n.stateNode, n.memoizedState !== null || o === null || Oe || o.parentNode.removeChild(o), Na(
            n,
            s
          );
          break;
        case 22:
          n.memoizedState === null && Na(
            n,
            s
          );
          break;
        case 30:
          gt(n, n.return), Na(
            n,
            s
          );
          break;
        case 7:
          gt(n, n.return);
        default:
          Na(
            n,
            s
          );
      }
      e = e.sibling;
    }
  }
  function un(e, t, n) {
    for (n = (t.subtreeFlags & 8772) !== 0 ? n : n & -2, t = t.child; t !== null; ) {
      var s = t.alternate, o = e, c = t, p = c.flags, b = (n & 1) !== 0;
      switch (c.tag) {
        case 0:
        case 11:
        case 15:
          un(
            o,
            c,
            n
          ), rl(4, c);
          break;
        case 1:
          if (un(
            o,
            c,
            n
          ), s = c, o = s.stateNode, typeof o.componentDidMount == "function")
            try {
              o.componentDidMount();
            } catch (D) {
              De(s, s.return, D);
            }
          if (s = c, o = s.updateQueue, o !== null) {
            var S = s.stateNode;
            try {
              var M = o.shared.hiddenCallbacks;
              if (M !== null)
                for (o.shared.hiddenCallbacks = null, o = 0; o < M.length; o++)
                  vp(M[o], S);
            } catch (D) {
              De(s, s.return, D);
            }
          }
          b && p & 64 && _0(c), En(c, c.return);
          break;
        case 27:
          (n & 2) !== 0 && O0(c);
        case 5:
          c.tag !== 5 && c.tag !== 27 || C0(c), un(
            o,
            c,
            n
          ), b && s === null && p & 4 && Gu(c), En(c, c.return);
          break;
        case 6:
          C0(c);
          break;
        case 26:
          S = c.stateNode, c.memoizedState !== null || S === null || rt || Hf(
            yl(S.ownerDocument),
            c.type,
            S
          ), un(
            o,
            c,
            n
          ), b && s === null && p & 4 && Gu(c), En(c, c.return);
          break;
        case 12:
          un(
            o,
            c,
            n
          );
          break;
        case 31:
          un(
            o,
            c,
            n
          ), b && p & 4 && $0(o, c);
          break;
        case 13:
          un(
            o,
            c,
            n
          ), b && p & 4 && Z0(o, c);
          break;
        case 22:
          c.memoizedState === null && un(
            o,
            c,
            n
          ), En(c, c.return);
          break;
        case 30:
          un(
            o,
            c,
            n
          ), En(c, c.return);
          break;
        case 7:
          En(c, c.return);
        default:
          un(
            o,
            c,
            n
          );
      }
      t = t.sibling;
    }
  }
  function nf(e, t) {
    var n = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Qs(n));
  }
  function af(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Qs(e));
  }
  function It(e, t, n, s) {
    var o = (n & 335544064) === n;
    if (t.subtreeFlags & (o ? 10262 : 10256))
      for (t = t.child; t !== null; )
        J0(
          e,
          t,
          n,
          s
        ), t = t.sibling;
    else o && L0(t);
  }
  function J0(e, t, n, s) {
    var o = (n & 335544064) === n;
    o && t.alternate === null && t.return !== null && t.return.alternate !== null && Ir(t);
    var c = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        It(
          e,
          t,
          n,
          s
        ), c & 2048 && rl(9, t);
        break;
      case 1:
        It(
          e,
          t,
          n,
          s
        );
        break;
      case 3:
        It(
          e,
          t,
          n,
          s
        ), o && Iu && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), c & 2048 && (c = null, t.alternate !== null && (c = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== c && (t.refCount++, c != null && Qs(c)));
        break;
      case 12:
        if (c & 2048) {
          It(
            e,
            t,
            n,
            s
          ), c = t.stateNode;
          try {
            var p = t.memoizedProps, b = p.id, S = p.onPostCommit;
            typeof S == "function" && S(
              b,
              t.alternate === null ? "mount" : "update",
              c.passiveEffectDuration,
              -0
            );
          } catch (M) {
            De(t, t.return, M);
          }
        } else
          It(
            e,
            t,
            n,
            s
          );
        break;
      case 31:
        It(
          e,
          t,
          n,
          s
        );
        break;
      case 13:
        It(
          e,
          t,
          n,
          s
        );
        break;
      case 23:
        break;
      case 22:
        p = t.stateNode, b = t.alternate, t.memoizedState !== null ? (o && b !== null && b.memoizedState === null && Ir(b), p._visibility & 2 ? It(
          e,
          t,
          n,
          s
        ) : ul(
          e,
          t
        )) : (o && b !== null && b.memoizedState !== null && Ir(t), p._visibility & 2 ? It(
          e,
          t,
          n,
          s
        ) : (p._visibility |= 2, Pi(
          e,
          t,
          n,
          s,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), c & 2048 && nf(b, t);
        break;
      case 24:
        It(
          e,
          t,
          n,
          s
        ), c & 2048 && af(t.alternate, t);
        break;
      case 30:
        o && (c = t.alternate, c !== null && (Mn(c.child, !0), Mn(t.child, !0))), It(
          e,
          t,
          n,
          s
        );
        break;
      default:
        It(
          e,
          t,
          n,
          s
        );
    }
  }
  function Pi(e, t, n, s, o) {
    for (o = o && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var c = e, p = t, b = n, S = s, M = p.flags;
      switch (p.tag) {
        case 0:
        case 11:
        case 15:
          Pi(
            c,
            p,
            b,
            S,
            o
          ), rl(8, p);
          break;
        case 23:
          break;
        case 22:
          var D = p.stateNode;
          p.memoizedState !== null ? D._visibility & 2 ? Pi(
            c,
            p,
            b,
            S,
            o
          ) : ul(
            c,
            p
          ) : (D._visibility |= 2, Pi(
            c,
            p,
            b,
            S,
            o
          )), o && M & 2048 && nf(
            p.alternate,
            p
          );
          break;
        case 24:
          Pi(
            c,
            p,
            b,
            S,
            o
          ), o && M & 2048 && af(p.alternate, p);
          break;
        default:
          Pi(
            c,
            p,
            b,
            S,
            o
          );
      }
      t = t.sibling;
    }
  }
  function ul(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var n = e, s = t, o = s.flags;
        switch (s.tag) {
          case 22:
            ul(n, s), o & 2048 && nf(
              s.alternate,
              s
            );
            break;
          case 24:
            ul(n, s), o & 2048 && af(s.alternate, s);
            break;
          default:
            ul(n, s);
        }
        t = t.sibling;
      }
  }
  var ri = 8192;
  function oi(e, t, n) {
    if (e.subtreeFlags & ri)
      for (e = e.child; e !== null; )
        F0(
          e,
          t,
          n
        ), e = e.sibling;
  }
  function F0(e, t, n) {
    switch (e.tag) {
      case 26:
        oi(
          e,
          t,
          n
        ), e.flags & ri && (e.memoizedState !== null ? TS(
          n,
          cn,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && iv(n, e)));
        break;
      case 5:
        oi(
          e,
          t,
          n
        ), e.flags & ri && (e = e.stateNode, (t & 335544128) === t && iv(n, e));
        break;
      case 3:
      case 4:
        var s = cn;
        cn = yl(e.stateNode.containerInfo), oi(
          e,
          t,
          n
        ), cn = s;
        break;
      case 22:
        e.memoizedState === null && (s = e.alternate, s !== null && s.memoizedState !== null ? (s = ri, ri = 16777216, oi(
          e,
          t,
          n
        ), ri = s) : oi(
          e,
          t,
          n
        ));
        break;
      case 30:
        if ((e.flags & ri) !== 0 && (s = e.memoizedProps.name, s != null && s !== "auto")) {
          var o = e.stateNode;
          o.paired = null, Ht === null && (Ht = /* @__PURE__ */ new Map()), Ht.set(s, o);
        }
        oi(
          e,
          t,
          n
        );
        break;
      default:
        oi(
          e,
          t,
          n
        );
    }
  }
  function W0(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function fl(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var s = t[n];
          ot = s, eg(
            s,
            e
          );
        }
      W0(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        I0(e), e = e.sibling;
  }
  function I0(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        fl(e), e.flags & 2048 && ja(9, e, e.return);
        break;
      case 3:
        fl(e);
        break;
      case 12:
        fl(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, ao(e)) : fl(e);
        break;
      default:
        fl(e);
    }
  }
  function ao(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var s = t[n];
          ot = s, eg(
            s,
            e
          );
        }
      W0(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          ja(8, t, t.return), ao(t);
          break;
        case 22:
          n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, ao(t));
          break;
        default:
          ao(t);
      }
      e = e.sibling;
    }
  }
  function eg(e, t) {
    for (; ot !== null; ) {
      var n = ot;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          ja(8, n, t);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var s = n.memoizedState.cachePool.pool;
            s != null && s.refCount++;
          }
          break;
        case 24:
          Qs(n.memoizedState.cache);
      }
      if (s = n.child, s !== null) s.return = n, ot = s;
      else
        e: for (n = e; ot !== null; ) {
          s = ot;
          var o = s.sibling, c = s.return;
          if (G0(s), s === n) {
            ot = null;
            break e;
          }
          if (o !== null) {
            o.return = c, ot = o;
            break e;
          }
          ot = c;
        }
    }
  }
  var y2 = {
    getCacheForType: function(e) {
      var t = ht(Fe), n = t.data.get(e);
      return n === void 0 && (n = e(), t.data.set(e, n)), n;
    },
    cacheSignal: function() {
      return ht(Fe).controller.signal;
    }
  }, x2 = typeof WeakMap == "function" ? WeakMap : Map, ze = 0, Be = null, we = null, Te = 0, Re = 0, qt = null, ka = !1, Ji = !1, sf = !1, na = 0, Ke = 0, Aa = 0, ci = 0, io = 0, Yt = 0, Fi = 0, dl = null, Ct = null, lf = !1, so = 0, tg = 0, lo = 1 / 0, ro = null, Ea = null, $e = 0, fn = null, ui = null, Rn = 0, rf = 0, of = null, ng = null, Wi = null, Ii = null, es = null, hl = 0, oo = null;
  function Gt() {
    return (ze & 2) !== 0 && Te !== 0 ? Te & -Te : ne.T !== null ? yf() : sm();
  }
  function ag() {
    if (Yt === 0)
      if ((Te & 536870912) === 0 || be) {
        var e = nr;
        nr <<= 1, (nr & 3932160) === 0 && (nr = 262144), Yt = e;
      } else Yt = 536870912;
    return e = mt.current, e !== null && (e.flags |= 32), Yt;
  }
  function ts(e, t) {
    if (t != null) {
      var n = e.stateNode, s = n.ref;
      s === null && (s = n.ref = Ug(
        Zn(e.memoizedProps, n)
      )), Ii === null && (Ii = []), Ii.push(t.bind(null, s));
    }
  }
  function zt(e, t, n) {
    (e === Be && (Re === 2 || Re === 9) || e.cancelPendingCommit !== null) && (ns(e, 0), _a(
      e,
      Te,
      Yt,
      !1
    )), Rs(e, n), ((ze & 2) === 0 || e !== Be) && (e === Be && ((ze & 2) === 0 && (ci |= n), Ke === 4 && _a(
      e,
      Te,
      Yt,
      !1
    )), Dn(e));
  }
  function ig(e, t, n) {
    if ((ze & 6) !== 0) throw Error(l(327));
    var s = !n && (t & 127) === 0 && (t & e.expiredLanes) === 0 || Os(e, t), o = s ? S2(e, t) : uf(e, t, !0), c = s;
    do {
      if (o === 0) {
        Ji && !s && _a(e, t, 0, !1);
        break;
      } else {
        if (n = e.current.alternate, c && !b2(n)) {
          o = uf(e, t, !1), c = !1;
          continue;
        }
        if (o === 2) {
          if (c = t, e.errorRecoveryDisabledLanes & c)
            var p = 0;
          else
            p = e.pendingLanes & -536870913, p = p !== 0 ? p : p & 536870912 ? 536870912 : 0;
          if (p !== 0) {
            t = p;
            e: {
              var b = e;
              o = dl;
              var S = b.current.memoizedState.isDehydrated;
              if (S && (ns(b, p).flags |= 256), p = uf(
                b,
                p,
                !1
              ), p !== 2 && p !== 6) {
                if (sf && !S) {
                  b.errorRecoveryDisabledLanes |= c, ci |= c, o = 4;
                  break e;
                }
                c = Ct, Ct = o, c !== null && (Ct === null ? Ct = c : Ct.push.apply(
                  Ct,
                  c
                ));
              }
              o = p;
            }
            if (c = !1, o !== 2) continue;
          }
        }
        if (o === 1) {
          ns(e, 0), _a(e, t, 0, !0);
          break;
        }
        e: {
          switch (s = e, c = o, c) {
            case 0:
            case 1:
              throw Error(l(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t)
                break;
            case 6:
              _a(
                s,
                t,
                Yt,
                !ka
              );
              break e;
            case 2:
              Ct = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(l(329));
          }
          if ((t & 62914560) === t && (o = so + 300 - Rt(), 10 < o)) {
            if (_a(
              s,
              t,
              Yt,
              !ka
            ), ir(s, 0, !0) !== 0) break e;
            Rn = t, s.timeoutHandle = _f(
              sg.bind(
                null,
                s,
                n,
                Ct,
                ro,
                lf,
                t,
                Yt,
                ci,
                Fi,
                ka,
                c,
                "Throttled",
                -0,
                0
              ),
              o
            );
            break e;
          }
          sg(
            s,
            n,
            Ct,
            ro,
            lf,
            t,
            Yt,
            ci,
            Fi,
            ka,
            c,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    Dn(e);
  }
  function sg(e, t, n, s, o, c, p, b, S, M, D, B, E, R) {
    e.timeoutHandle = -1;
    var J = t.subtreeFlags, ee = (c & 335544064) === c;
    if (B = null, (ee || J & 8192 || (J & 16785408) === 16785408) && (B = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: Nn
    }, Ht = null, F0(
      t,
      c,
      B
    ), ee && (J = B, ee = e.containerInfo, ee = (ee.nodeType === 9 ? ee : ee.ownerDocument).__reactViewTransition, ee != null && (J.count++, J.waitingForViewTransition = !0, J = wl.bind(J), ee.finished.then(J, J))), J = (c & 62914560) === c ? so - Rt() : (c & 4194048) === c ? tg - Rt() : 0, J = jS(
      B,
      J
    ), J !== null)) {
      Rn = c, e.cancelPendingCommit = J(
        hg.bind(
          null,
          e,
          t,
          c,
          n,
          s,
          o,
          p,
          b,
          S,
          M,
          D,
          B,
          null,
          E,
          R
        )
      ), _a(e, c, p, !M);
      return;
    }
    hg(
      e,
      t,
      c,
      n,
      s,
      o,
      p,
      b,
      S,
      M,
      D,
      B
    );
  }
  function b2(e) {
    for (var t = e; ; ) {
      var n = t.tag;
      if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null)))
        for (var s = 0; s < n.length; s++) {
          var o = n[s], c = o.getSnapshot;
          o = o.value;
          try {
            if (!Lt(c(), o)) return !1;
          } catch {
            return !1;
          }
        }
      if (n = t.child, t.subtreeFlags & 16384 && n !== null)
        n.return = t, t = n;
      else {
        if (t === e) break;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === e) return !0;
          t = t.return;
        }
        t.sibling.return = t.return, t = t.sibling;
      }
    }
    return !0;
  }
  function _a(e, t, n, s) {
    t = em(e, t), t &= ~io, t &= ~ci, e.suspendedLanes |= t, e.pingedLanes &= ~t, s && (e.warmLanes |= t), s = e.expirationTimes;
    for (var o = t; 0 < o; ) {
      var c = 31 - Vt(o), p = 1 << c;
      s[c] = -1, o &= ~p;
    }
    n !== 0 && nm(e, n, t);
  }
  function co() {
    return (ze & 6) === 0 ? (ml(0), !1) : !0;
  }
  function cf() {
    if (we !== null) {
      if (Re === 0)
        var e = we.return;
      else
        e = we, Jn = Fa = null, gu(e), Yi = null, Fs = 0, e = we;
      for (; e !== null; )
        E0(e.alternate, e), e = e.return;
      we = null;
    }
  }
  function ns(e, t) {
    var n = e.timeoutHandle;
    return n !== -1 && (e.timeoutHandle = -1, X2(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Rn = 0, cf(), Be = e, we = n = Qn(e.current, null), Te = t, Re = 0, qt = null, ka = !1, Ji = Os(e, t), sf = !1, Fi = Yt = io = ci = Aa = Ke = 0, Ct = dl = null, lf = !1, na = em(e, t), vr(), n;
  }
  function lg(e, t) {
    ve = null, ne.H = Yr, t === qi || t === Er ? (t = hp(), Re = 3) : t === au ? (t = hp(), Re = 4) : Re = t === Cu ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, qt = t, we === null && (Ke = 1, Gr(
      e,
      Pt(t, e.current)
    ));
  }
  function rg() {
    var e = mt.current;
    return e === null ? !0 : (Te & 4194048) === Te ? xt === null : (Te & 62914560) === Te || (Te & 536870912) !== 0 ? e === xt : !1;
  }
  function og() {
    var e = ne.H;
    return ne.H = Yr, e === null ? Yr : e;
  }
  function cg() {
    var e = ne.A;
    return ne.A = y2, e;
  }
  function uo() {
    Ke = 4, ka || (Te & 4194048) !== Te && mt.current !== null || (Ji = !0), (Aa & 134217727) === 0 && (ci & 134217727) === 0 || Be === null || _a(
      Be,
      Te,
      Yt,
      !1
    );
  }
  function uf(e, t, n) {
    var s = ze;
    ze |= 2;
    var o = og(), c = cg();
    (Be !== e || Te !== t) && (ro = null, ns(e, t)), t = !1;
    var p = Ke;
    e: do
      try {
        if (Re !== 0 && we !== null) {
          var b = we, S = qt;
          switch (Re) {
            case 8:
              cf(), p = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              mt.current === null && (t = !0);
              var M = Re;
              if (Re = 0, qt = null, as(e, b, S, M), n && Ji) {
                p = 0;
                break e;
              }
              break;
            default:
              M = Re, Re = 0, qt = null, as(e, b, S, M);
          }
        }
        w2(), p = Ke;
        break;
      } catch (D) {
        lg(e, D);
      }
    while (!0);
    return t && e.shellSuspendCounter++, Jn = Fa = null, ze = s, ne.H = o, ne.A = c, we === null && (Be = null, Te = 0, vr()), p;
  }
  function w2() {
    for (; we !== null; ) ug(we);
  }
  function S2(e, t) {
    var n = ze;
    ze |= 2;
    var s = og(), o = cg();
    Be !== e || Te !== t ? (ro = null, lo = Rt() + 500, ns(e, t)) : Ji = Os(
      e,
      t
    );
    e: do
      try {
        if (Re !== 0 && we !== null) {
          t = we;
          var c = qt;
          t: switch (Re) {
            case 1:
              Re = 0, qt = null, as(e, t, c, 1);
              break;
            case 2:
            case 9:
              if (fp(c)) {
                Re = 0, qt = null, fg(t);
                break;
              }
              t = function() {
                Re !== 2 && Re !== 9 || Be !== e || (Re = 7), Dn(e);
              }, c.then(t, t);
              break e;
            case 3:
              Re = 7;
              break e;
            case 4:
              Re = 5;
              break e;
            case 7:
              fp(c) ? (Re = 0, qt = null, fg(t)) : (Re = 0, qt = null, as(e, t, c, 7));
              break;
            case 5:
              var p = null;
              switch (we.tag) {
                case 26:
                  p = we.memoizedState;
                case 5:
                case 27:
                  var b = we;
                  if (p ? nv(p) : b.stateNode.complete) {
                    Re = 0, qt = null;
                    var S = b.sibling;
                    if (S !== null) we = S;
                    else {
                      var M = b.return;
                      M !== null ? (we = M, fo(M)) : we = null;
                    }
                    break t;
                  }
              }
              Re = 0, qt = null, as(e, t, c, 5);
              break;
            case 6:
              Re = 0, qt = null, as(e, t, c, 6);
              break;
            case 8:
              cf(), Ke = 6;
              break e;
            default:
              throw Error(l(462));
          }
        }
        T2();
        break;
      } catch (D) {
        lg(e, D);
      }
    while (!0);
    return Jn = Fa = null, ne.H = s, ne.A = o, ze = n, we !== null ? 0 : (Be = null, Te = 0, vr(), Ke);
  }
  function T2() {
    for (; we !== null && !Hb(); )
      ug(we);
  }
  function ug(e) {
    var t = k0(e.alternate, e, na);
    e.memoizedProps = e.pendingProps, t === null ? fo(e) : we = t;
  }
  function fg(e) {
    var t = e, n = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = x0(
          n,
          t,
          t.pendingProps,
          t.type,
          void 0,
          Te
        );
        break;
      case 11:
        t = x0(
          n,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          Te
        );
        break;
      case 5:
        gu(t);
        var s = t;
        s === lt && (be ? (Tr(s), s.tag === 5 && s.stateNode != null && (Ye = s.stateNode)) : (Tr(s), be = !0));
      default:
        E0(n, t), t = we = ep(t, na), t = k0(n, t, na);
    }
    e.memoizedProps = e.pendingProps, t === null ? fo(e) : we = t;
  }
  function as(e, t, n, s) {
    Jn = Fa = null, gu(t), Yi = null, Fs = 0;
    var o = t.return;
    try {
      if (u2(
        e,
        o,
        t,
        n,
        Te
      )) {
        Ke = 1, Gr(
          e,
          Pt(n, e.current)
        ), we = null;
        return;
      }
    } catch (c) {
      if (o !== null) throw we = o, c;
      Ke = 1, Gr(
        e,
        Pt(n, e.current)
      ), we = null;
      return;
    }
    t.flags & 32768 ? (be || s === 1 ? e = !0 : Ji || (Te & 536870912) !== 0 ? e = !1 : (ka = e = !0, (s === 2 || s === 9 || s === 3 || s === 6) && (s = mt.current, s !== null && s.tag === 13 && (s.flags |= 16384))), dg(t, e)) : fo(t);
  }
  function fo(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        dg(
          t,
          ka
        );
        return;
      }
      e = t.return;
      var n = m2(
        t.alternate,
        t,
        na
      );
      if (n !== null) {
        we = n;
        return;
      }
      if (t = t.sibling, t !== null) {
        we = t;
        return;
      }
      we = t = e;
    } while (t !== null);
    Ke === 0 && (Ke = 5);
  }
  function dg(e, t) {
    do {
      var n = p2(e.alternate, e);
      if (n !== null) {
        n.flags &= 32767, we = n;
        return;
      }
      if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
        we = e;
        return;
      }
      we = e = n;
    } while (e !== null);
    Ke = 6, we = null;
  }
  function hg(e, t, n, s, o, c, p, b, S, M, D, B) {
    e.cancelPendingCommit = null;
    do
      ho();
    while ($e !== 0);
    if ((ze & 6) !== 0) throw Error(l(327));
    if (t !== null) {
      if (t === e.current) throw Error(l(177));
      e === Be && (we = Be = null, Te = 0), ui = t, fn = e, Rn = n, of = o, ng = s, j2(
        e,
        t,
        n,
        p,
        b,
        S,
        B
      );
    }
  }
  function j2(e, t, n, s, o, c, p) {
    var b = t.lanes | t.childLanes;
    if (rf = b, b |= Xc, Jb(
      e,
      n,
      b,
      s,
      o,
      c
    ), Ii = null, (n & 335544064) === n ? (es = Ww(e), s = 10262) : (es = null, s = 10256), (t.subtreeFlags & s) !== 0 || (t.flags & s) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, M2(er, function() {
      return mf(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), Fr = !1, s = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || s) {
      s = ne.T, ne.T = null, o = fe.p, fe.p = 2, c = ze, ze |= 4;
      try {
        g2(e, t, n);
      } finally {
        ze = c, fe.p = o, ne.T = s;
      }
    }
    $e = 1, Fr ? Wi = J2(
      p,
      e.containerInfo,
      es,
      ff,
      df,
      k2,
      hf,
      mf,
      N2
    ) : (ff(), df(), hf());
  }
  function N2(e) {
    if ($e !== 0) {
      var t = fn.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function k2() {
    $e === 3 && ($e = 0, P0(ui, fn), $e = 4);
  }
  function ff() {
    if ($e === 1) {
      $e = 0;
      var e = fn, t = ui, n = Rn, s = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || s) {
        s = ne.T, ne.T = null;
        var o = fe.p;
        fe.p = 2;
        var c = ze;
        ze |= 4;
        try {
          cl = eo = !1, K0(t, e, n), n = kf;
          var p = Xm(e.containerInfo), b = n.focusedElem, S = n.selectionRange;
          if (p !== b && b && b.ownerDocument && Gm(
            b.ownerDocument.documentElement,
            b
          )) {
            if (S !== null && Bc(b)) {
              var M = S.start, D = S.end;
              if (D === void 0 && (D = M), "selectionStart" in b)
                b.selectionStart = M, b.selectionEnd = Math.min(
                  D,
                  b.value.length
                );
              else {
                var B = b.ownerDocument || document, E = B && B.defaultView || window;
                if (E.getSelection) {
                  var R = E.getSelection(), J = b.textContent.length, ee = Math.min(S.start, J), ye = S.end === void 0 ? ee : Math.min(S.end, J);
                  !R.extend && ee > ye && (p = ye, ye = ee, ee = p);
                  var _ = Ym(
                    b,
                    ee
                  ), j = Ym(
                    b,
                    ye
                  );
                  if (_ && j && (R.rangeCount !== 1 || R.anchorNode !== _.node || R.anchorOffset !== _.offset || R.focusNode !== j.node || R.focusOffset !== j.offset)) {
                    var z = B.createRange();
                    z.setStart(_.node, _.offset), R.removeAllRanges(), ee > ye ? (R.addRange(z), R.extend(j.node, j.offset)) : (z.setEnd(j.node, j.offset), R.addRange(z));
                  }
                }
              }
            }
            for (B = [], R = b; R = R.parentNode; )
              R.nodeType === 1 && B.push({
                element: R,
                left: R.scrollLeft,
                top: R.scrollTop
              });
            for (typeof b.focus == "function" && b.focus(), b = 0; b < B.length; b++) {
              var L = B[b];
              L.element.scrollLeft = L.left, L.element.scrollTop = L.top;
            }
          }
          fs = !!Nf, kf = Nf = null;
        } finally {
          ze = c, fe.p = o, ne.T = s;
        }
      }
      e.current = t, $e = 2;
    }
  }
  function df() {
    if ($e === 2) {
      $e = 0;
      var e = fn, t = ui, n = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || n) {
        n = ne.T, ne.T = null;
        var s = fe.p;
        fe.p = 2;
        var o = ze;
        ze |= 4;
        try {
          q0(e, t.alternate, t);
        } finally {
          ze = o, fe.p = s, ne.T = n;
        }
      }
      $e = 3;
    }
  }
  function hf() {
    if ($e === 4 || $e === 3) {
      $e = 0;
      var e = Wi;
      Wi = null, qb();
      var t = fn, n = ui, s = Rn, o = ng, c = (s & 335544064) === s ? 10262 : 10256;
      if ((n.subtreeFlags & c) !== 0 || (n.flags & c) !== 0 ? $e = 5 : ($e = 0, ui = fn = null, mg(t, t.pendingLanes)), c = t.pendingLanes, c === 0 && (Ea = null), wc(s), n = n.stateNode, Dt && typeof Dt.onCommitFiberRoot == "function")
        try {
          Dt.onCommitFiberRoot(
            zs,
            n,
            void 0,
            (n.current.flags & 128) === 128
          );
        } catch {
        }
      if (o !== null) {
        n = ne.T, c = fe.p, fe.p = 2, ne.T = null;
        try {
          for (var p = t.onRecoverableError, b = 0; b < o.length; b++) {
            var S = o[b];
            p(S.value, {
              componentStack: S.stack
            });
          }
        } finally {
          ne.T = n, fe.p = c;
        }
      }
      if (o = Ii, p = es, es = null, o !== null && (Ii = null, p === null && (p = []), e !== null))
        for (S = 0; S < o.length; S++)
          n = (0, o[S])(
            p
          ), n !== void 0 && e.finished.finally(n);
      (Rn & 3) !== 0 && ho(), Dn(t), c = t.pendingLanes, (s & 261930) !== 0 && (c & 42) !== 0 ? t === oo ? hl++ : (hl = 0, oo = t) : (hl = 0, oo = null), ml(0);
    }
  }
  function mg(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Qs(t)));
  }
  function ho() {
    return Wi !== null && (Wi.skipTransition(), Wi = null), ff(), df(), hf(), mf();
  }
  function mf() {
    if ($e !== 5) return !1;
    var e = fn, t = rf;
    rf = 0;
    var n = wc(Rn), s = ne.T, o = fe.p;
    try {
      fe.p = 32 > n ? 32 : n, ne.T = null, n = of, of = null;
      var c = fn, p = Rn;
      if ($e = 0, ui = fn = null, Rn = 0, (ze & 6) !== 0) throw Error(l(331));
      var b = ze;
      if (ze |= 4, I0(c.current), J0(
        c,
        c.current,
        p,
        n
      ), ze = b, ml(0, !1), Dt && typeof Dt.onPostCommitFiberRoot == "function")
        try {
          Dt.onPostCommitFiberRoot(zs, c);
        } catch {
        }
      return !0;
    } finally {
      fe.p = o, ne.T = s, mg(e, t);
    }
  }
  function pg(e, t, n) {
    t = Pt(n, t), t = Mu(e.stateNode, t, 2), e = ba(e, t, 2), e !== null && (Rs(e, 2), Dn(e));
  }
  function De(e, t, n) {
    if (e.tag === 3)
      pg(e, e, n);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          pg(
            t,
            e,
            n
          );
          break;
        } else if (t.tag === 1) {
          var s = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof s.componentDidCatch == "function" && (Ea === null || !Ea.has(s))) {
            e = Pt(n, e), n = f0(2), s = ba(t, n, 2), s !== null && (d0(
              n,
              s,
              t,
              e
            ), Rs(s, 2), Dn(s));
            break;
          }
        }
        t = t.return;
      }
  }
  function pf(e, t, n) {
    var s = e.pingCache;
    if (s === null) {
      s = e.pingCache = new x2();
      var o = /* @__PURE__ */ new Set();
      s.set(t, o);
    } else
      o = s.get(t), o === void 0 && (o = /* @__PURE__ */ new Set(), s.set(t, o));
    o.has(n) || (sf = !0, o.add(n), e = A2.bind(null, e, t, n), t.then(e, e));
  }
  function A2(e, t, n) {
    var s = e.pingCache;
    s !== null && s.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, Be === e && (Te & n) === n && ((Ke === 4 || Ke === 3 && (Te & 62914560) === Te && 300 > Rt() - so) && (ze & 2) === 0 ? ns(e, 0) : io |= n, Fi === Te && (Fi = 0)), Dn(e);
  }
  function gg(e, t) {
    t === 0 && (t = tm()), e = Qa(e, t), e !== null && (Rs(e, t), Dn(e));
  }
  function E2(e) {
    var t = e.memoizedState, n = 0;
    t !== null && (n = t.retryLane), gg(e, n);
  }
  function _2(e, t) {
    var n = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var s = e.stateNode, o = e.memoizedState;
        o !== null && (n = o.retryLane);
        break;
      case 19:
        s = e.stateNode;
        break;
      case 22:
        s = e.stateNode._retryCache;
        break;
      default:
        throw Error(l(314));
    }
    s !== null && s.delete(t), gg(e, n);
  }
  function M2(e, t) {
    return vc(e, t);
  }
  var is = null, ss = null, gf = !1, mo = !1, vf = !1, Ma = 0;
  function Dn(e) {
    e !== ss && e.next === null && (ss === null ? is = ss = e : ss = ss.next = e), mo = !0, gf || (gf = !0, z2());
  }
  function ml(e, t) {
    if (!vf && mo) {
      vf = !0;
      do
        for (var n = !1, s = is; s !== null; ) {
          if (e !== 0) {
            var o = s.pendingLanes;
            if (o === 0) var c = 0;
            else {
              var p = s.suspendedLanes, b = s.pingedLanes;
              c = (1 << 31 - Vt(42 | e) + 1) - 1, c &= o & ~(p & ~b), c = c & 201326741 ? c & 201326741 | 1 : c ? c | 2 : 0;
            }
            c !== 0 && (n = !0, bg(s, c));
          } else
            c = Te, c = ir(
              s,
              s === Be ? c : 0,
              s.cancelPendingCommit !== null || s.timeoutHandle !== -1
            ), (c & 3) === 0 || Os(s, c) || (n = !0, bg(s, c));
          s = s.next;
        }
      while (n);
      vf = !1;
    }
  }
  function C2() {
    vg();
  }
  function vg() {
    mo = gf = !1;
    var e = 0;
    Ma !== 0 && G2() && (e = Ma);
    for (var t = Rt(), n = null, s = is; s !== null; ) {
      var o = s.next, c = yg(s, t);
      c === 0 ? (s.next = null, n === null ? is = o : n.next = o, o === null && (ss = n)) : (n = s, (e !== 0 || (c & 3) !== 0) && (mo = !0)), s = o;
    }
    $e !== 0 && $e !== 5 || ml(e), Ma !== 0 && (Ma = 0);
  }
  function yg(e, t) {
    for (var n = e.suspendedLanes, s = e.pingedLanes, o = e.expirationTimes, c = e.pendingLanes & -62914561; 0 < c; ) {
      var p = 31 - Vt(c), b = 1 << p, S = o[p];
      S === -1 ? ((b & n) === 0 || (b & s) !== 0) && (o[p] = Pb(b, t)) : S <= t && (e.expiredLanes |= b), c &= ~b;
    }
    if (t = Be, n = Te, n = ir(
      e,
      e === t ? n : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), s = e.callbackNode, n === 0 || e === t && (Re === 2 || Re === 9) || e.cancelPendingCommit !== null)
      return s !== null && s !== null && yc(s), e.callbackNode = null, e.callbackPriority = 0;
    if ((n & 3) === 0 || Os(e, n)) {
      if (t = n & -n, t === e.callbackPriority) return t;
      switch (s !== null && yc(s), wc(n)) {
        case 2:
        case 8:
          n = Wh;
          break;
        case 32:
          n = er;
          break;
        case 268435456:
          n = Ih;
          break;
        default:
          n = er;
      }
      return s = xg.bind(null, e), n = vc(n, s), e.callbackPriority = t, e.callbackNode = n, t;
    }
    return s !== null && s !== null && yc(s), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function xg(e, t) {
    if ($e !== 0 && $e !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var n = e.callbackNode;
    if (ho() && e.callbackNode !== n)
      return null;
    var s = Te;
    return s = ir(
      e,
      e === Be ? s : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), s === 0 ? null : (ig(e, s, t), yg(e, Rt()), e.callbackNode != null && e.callbackNode === n ? xg.bind(null, e) : null);
  }
  function bg(e, t) {
    if (ho()) return null;
    ig(e, t, !0);
  }
  function z2() {
    $2(function() {
      (ze & 6) !== 0 ? vc(
        Fh,
        C2
      ) : vg();
    });
  }
  function yf() {
    if (Ma === 0) {
      var e = ei;
      e === 0 && (e = tr, tr <<= 1, (tr & 261888) === 0 && (tr = 256)), Ma = e;
    }
    return Ma;
  }
  function wg(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : cr(e);
  }
  function O2(e, t, n, s, o) {
    if (t === "submit" && n && n.stateNode === o) {
      var c = wg(
        (o[At] || null).action
      ), p = s.submitter;
      p && (t = (t = p[At] || null) ? wg(t.formAction) : p.getAttribute("formAction"), t !== null && (c = t, p = null));
      var b = new hr(
        "action",
        "action",
        null,
        s,
        o
      );
      e.push({
        event: b,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (s.defaultPrevented) {
                if (Ma !== 0) {
                  var S = new FormData(o, p);
                  Nu(
                    n,
                    {
                      pending: !0,
                      data: S,
                      method: o.method,
                      action: c
                    },
                    null,
                    S
                  );
                }
              } else
                typeof c == "function" && (b.preventDefault(), S = new FormData(o, p), Nu(
                  n,
                  {
                    pending: !0,
                    data: S,
                    method: o.method,
                    action: c
                  },
                  c,
                  S
                ));
            },
            currentTarget: o
          }
        ]
      });
    }
  }
  for (var xf = 0; xf < Gc.length; xf++) {
    var bf = Gc[xf], R2 = bf.toLowerCase(), D2 = bf[0].toUpperCase() + bf.slice(1);
    rn(
      R2,
      "on" + D2
    );
  }
  rn(Km, "onAnimationEnd"), rn(Qm, "onAnimationIteration"), rn(Pm, "onAnimationStart"), rn("dblclick", "onDoubleClick"), rn("focusin", "onFocus"), rn("focusout", "onBlur"), rn(Xw, "onTransitionRun"), rn($w, "onTransitionStart"), rn(Zw, "onTransitionCancel"), rn(Jm, "onTransitionEnd"), Ai("onMouseEnter", ["mouseout", "mouseover"]), Ai("onMouseLeave", ["mouseout", "mouseover"]), Ai("onPointerEnter", ["pointerout", "pointerover"]), Ai("onPointerLeave", ["pointerout", "pointerover"]), $a(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), $a(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), $a("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), $a(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), $a(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), $a(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var pl = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), V2 = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(pl)
  );
  function Sg(e, t) {
    t = (t & 4) !== 0;
    for (var n = 0; n < e.length; n++) {
      var s = e[n], o = s.event;
      s = s.listeners;
      e: {
        var c = void 0;
        if (t)
          for (var p = s.length - 1; 0 <= p; p--) {
            var b = s[p], S = b.instance, M = b.currentTarget;
            if (b = b.listener, S !== c && o.isPropagationStopped())
              break e;
            c = b, o.currentTarget = M;
            try {
              c(o);
            } catch (D) {
              gr(D);
            }
            o.currentTarget = null, c = S;
          }
        else
          for (p = 0; p < s.length; p++) {
            if (b = s[p], S = b.instance, M = b.currentTarget, b = b.listener, S !== c && o.isPropagationStopped())
              break e;
            c = b, o.currentTarget = M;
            try {
              c(o);
            } catch (D) {
              gr(D);
            }
            o.currentTarget = null, c = S;
          }
      }
    }
  }
  function Se(e, t) {
    var n = t[rm];
    n === void 0 && (n = t[rm] = /* @__PURE__ */ new Set());
    var s = e + "__bubble";
    n.has(s) || (Tg(t, e, 2, !1), n.add(s));
  }
  function wf(e, t, n) {
    var s = 0;
    t && (s |= 4), Tg(
      n,
      e,
      s,
      t
    );
  }
  var po = "_reactListening" + Math.random().toString(36).slice(2);
  function Sf(e) {
    if (!e[po]) {
      e[po] = !0, um.forEach(function(n) {
        n !== "selectionchange" && (V2.has(n) || wf(n, !1, e), wf(n, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[po] || (t[po] = !0, wf("selectionchange", !1, t));
    }
  }
  function Tg(e, t, n, s) {
    switch (dv(t)) {
      case 2:
        var o = ES;
        break;
      case 8:
        o = _S;
        break;
      default:
        o = Yf;
    }
    n = o.bind(
      null,
      t,
      n,
      e
    ), o = void 0, !_c || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (o = !0), s ? o !== void 0 ? e.addEventListener(t, n, {
      capture: !0,
      passive: o
    }) : e.addEventListener(t, n, !0) : o !== void 0 ? e.addEventListener(t, n, {
      passive: o
    }) : e.addEventListener(t, n, !1);
  }
  function Tf(e, t, n, s, o) {
    var c = s;
    if ((t & 1) === 0 && (t & 2) === 0 && s !== null)
      e: for (; ; ) {
        if (s === null) return;
        var p = s.tag;
        if (p === 3 || p === 4) {
          var b = s.stateNode.containerInfo;
          if (b === o) break;
          if (p === 4)
            for (p = s.return; p !== null; ) {
              var S = p.tag;
              if ((S === 3 || S === 4) && p.stateNode.containerInfo === o)
                return;
              p = p.return;
            }
          for (; b !== null; ) {
            if (p = Xa(b), p === null) return;
            if (S = p.tag, S === 5 || S === 6 || S === 26 || S === 27) {
              s = c = p;
              continue e;
            }
            b = b.parentNode;
          }
        }
        s = s.return;
      }
    Tm(function() {
      var M = c, D = Ac(n), B = [];
      e: {
        var E = Fm.get(e);
        if (E !== void 0) {
          var R = hr, J = e;
          switch (e) {
            case "keypress":
              if (fr(n) === 0) break e;
            case "keydown":
            case "keyup":
              R = bw;
              break;
            case "focusin":
              J = "focus", R = Oc;
              break;
            case "focusout":
              J = "blur", R = Oc;
              break;
            case "beforeblur":
            case "afterblur":
              R = Oc;
              break;
            case "click":
              if (n.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              R = km;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              R = ow;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              R = Nw;
              break;
            case Km:
            case Qm:
            case Pm:
              R = fw;
              break;
            case Jm:
              R = Aw;
              break;
            case "scroll":
            case "scrollend":
              R = lw;
              break;
            case "wheel":
              R = _w;
              break;
            case "copy":
            case "cut":
            case "paste":
              R = hw;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              R = Em;
              break;
            case "submit":
              R = Tw;
              break;
            case "toggle":
            case "beforetoggle":
              R = Cw;
          }
          var ee = (t & 4) !== 0, ye = !ee && (e === "scroll" || e === "scrollend"), _ = ee ? E !== null ? E + "Capture" : null : E;
          ee = [];
          for (var j = M, z; j !== null; ) {
            var L = j;
            if (z = L.stateNode, L = L.tag, L !== 5 && L !== 26 && L !== 27 || z === null || _ === null || (L = Us(j, _), L != null && ee.push(
              gl(j, L, z)
            )), ye) break;
            j = j.return;
          }
          0 < ee.length && (E = new R(
            E,
            J,
            null,
            n,
            D
          ), B.push({ event: E, listeners: ee }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (R = e === "mouseover" || e === "pointerover", E = e === "mouseout" || e === "pointerout", R && n !== kc && (J = n.relatedTarget || n.fromElement) && (Xa(J) || J[ji]))
            break e;
          (E || R) && (J = D.window === D ? D : (R = D.ownerDocument) ? R.defaultView || R.parentWindow : window, E ? (R = n.relatedTarget || n.toElement, E = M, R = R ? Xa(R) : null, R !== null && (ye = d(R), ee = R.tag, R !== ye || ee !== 5 && ee !== 27 && ee !== 6) && (R = null)) : (E = null, R = M), E !== R && (ee = km, L = "onMouseLeave", _ = "onMouseEnter", j = "mouse", (e === "pointerout" || e === "pointerover") && (ee = Em, L = "onPointerLeave", _ = "onPointerEnter", j = "pointer"), ye = E == null ? J : Vs(E), z = R == null ? J : Vs(R), J = new ee(
            L,
            j + "leave",
            E,
            n,
            D
          ), J.target = ye, J.relatedTarget = z, L = null, Xa(D) === M && (ee = new ee(
            _,
            j + "enter",
            R,
            n,
            D
          ), ee.target = z, ee.relatedTarget = ye, L = ee), ye = L, ee = E && R ? G(
            E,
            R,
            U2
          ) : null, E !== null && jg(
            B,
            J,
            E,
            ee,
            !1
          ), R !== null && ye !== null && jg(
            B,
            ye,
            R,
            ee,
            !0
          )));
        }
        e: {
          if (E = M ? Vs(M) : window, R = E.nodeName && E.nodeName.toLowerCase(), R === "select" || R === "input" && E.type === "file")
            var W = Vm;
          else if (Rm(E))
            if (Um)
              W = qw;
            else {
              W = Bw;
              var je = Lw;
            }
          else
            R = E.nodeName, !R || R.toLowerCase() !== "input" || E.type !== "checkbox" && E.type !== "radio" ? M && Nc(M.elementType) && (W = Vm) : W = Hw;
          if (W && (W = W(e, M))) {
            Dm(
              B,
              W,
              n,
              D
            );
            break e;
          }
          je && je(e, E, M);
        }
        switch (je = M ? Vs(M) : window, e) {
          case "focusin":
            (Rm(je) || je.contentEditable === "true") && (Oi = je, Hc = M, $s = null);
            break;
          case "focusout":
            $s = Hc = Oi = null;
            break;
          case "mousedown":
            qc = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            qc = !1, $m(B, n, D);
            break;
          case "selectionchange":
            if (Gw) break;
          case "keydown":
          case "keyup":
            $m(B, n, D);
        }
        var ie;
        if (Dc)
          e: {
            switch (e) {
              case "compositionstart":
                var ue = "onCompositionStart";
                break e;
              case "compositionend":
                ue = "onCompositionEnd";
                break e;
              case "compositionupdate":
                ue = "onCompositionUpdate";
                break e;
            }
            ue = void 0;
          }
        else
          zi ? zm(e, n) && (ue = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (ue = "onCompositionStart");
        ue && (_m && n.locale !== "ko" && (zi || ue !== "onCompositionStart" ? ue === "onCompositionEnd" && zi && (ie = jm()) : (fa = D, Mc = "value" in fa ? fa.value : fa.textContent, zi = !0)), je = go(M, ue), 0 < je.length && (ue = new Am(
          ue,
          e,
          null,
          n,
          D
        ), B.push({ event: ue, listeners: je }), ie ? ue.data = ie : (ie = Om(n), ie !== null && (ue.data = ie)))), (ie = Ow ? Rw(e, n) : Dw(e, n)) && (ue = go(M, "onBeforeInput"), 0 < ue.length && (je = new Am(
          "onBeforeInput",
          "beforeinput",
          null,
          n,
          D
        ), B.push({
          event: je,
          listeners: ue
        }), je.data = ie)), O2(
          B,
          e,
          M,
          n,
          D
        );
      }
      Sg(B, t);
    });
  }
  function gl(e, t, n) {
    return {
      instance: e,
      listener: t,
      currentTarget: n
    };
  }
  function go(e, t) {
    for (var n = t + "Capture", s = []; e !== null; ) {
      var o = e, c = o.stateNode;
      if (o = o.tag, o !== 5 && o !== 26 && o !== 27 || c === null || (o = Us(e, n), o != null && s.unshift(
        gl(e, o, c)
      ), o = Us(e, t), o != null && s.push(
        gl(e, o, c)
      )), e.tag === 3) return s;
      e = e.return;
    }
    return [];
  }
  function U2(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function jg(e, t, n, s, o) {
    for (var c = t._reactName, p = []; n !== null && n !== s; ) {
      var b = n, S = b.alternate, M = b.stateNode;
      if (b = b.tag, S !== null && S === s) break;
      b !== 5 && b !== 26 && b !== 27 || M === null || (S = M, o ? (M = Us(n, c), M != null && p.unshift(
        gl(n, M, S)
      )) : o || (M = Us(n, c), M != null && p.push(
        gl(n, M, S)
      ))), n = n.return;
    }
    p.length !== 0 && e.push({ event: t, listeners: p });
  }
  var L2 = /\r\n?/g, B2 = /\u0000|\uFFFD/g;
  function Ng(e) {
    return (typeof e == "string" ? e : "" + e).replace(L2, `
`).replace(B2, "");
  }
  function kg(e, t) {
    return t = Ng(t), Ng(e) === t;
  }
  function Ve(e, t, n, s, o, c) {
    switch (n) {
      case "children":
        if (typeof s == "string")
          t === "body" || t === "textarea" && s === "" || _i(e, s);
        else if (typeof s == "number" || typeof s == "bigint")
          t !== "body" && _i(e, "" + s);
        else return;
        break;
      case "className":
        or(e, "class", s);
        break;
      case "tabIndex":
        or(e, "tabindex", s);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        or(e, n, s);
        break;
      case "style":
        wm(e, s, c);
        return;
      case "data":
        if (t !== "object") {
          or(e, "data", s);
          break;
        }
      case "src":
      case "href":
        if (s === "" && (t !== "a" || n !== "href")) {
          e.removeAttribute(n);
          break;
        }
        if (s == null || typeof s == "function" || typeof s == "symbol" || typeof s == "boolean") {
          e.removeAttribute(n);
          break;
        }
        s = cr(s), e.setAttribute(n, s);
        break;
      case "action":
      case "formAction":
        if (typeof s == "function") {
          e.setAttribute(
            n,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof c == "function" && (n === "formAction" ? (t !== "input" && Ve(e, t, "name", o.name, o, null), Ve(
            e,
            t,
            "formEncType",
            o.formEncType,
            o,
            null
          ), Ve(
            e,
            t,
            "formMethod",
            o.formMethod,
            o,
            null
          ), Ve(
            e,
            t,
            "formTarget",
            o.formTarget,
            o,
            null
          )) : (Ve(e, t, "encType", o.encType, o, null), Ve(e, t, "method", o.method, o, null), Ve(e, t, "target", o.target, o, null)));
        if (s == null || typeof s == "symbol" || typeof s == "boolean") {
          e.removeAttribute(n);
          break;
        }
        s = cr(s), e.setAttribute(n, s);
        break;
      case "onClick":
        s != null && (e.onclick = Nn);
        return;
      case "onScroll":
        s != null && Se("scroll", e);
        return;
      case "onScrollEnd":
        s != null && Se("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (s != null) {
          if (typeof s != "object" || !("__html" in s))
            throw Error(l(61));
          if (n = s.__html, n != null) {
            if (o.children != null) throw Error(l(60));
            c?.__html !== n && (e.innerHTML = n);
          }
        }
        break;
      case "multiple":
        e.multiple = s && typeof s != "function" && typeof s != "symbol";
        break;
      case "muted":
        e.muted = s && typeof s != "function" && typeof s != "symbol";
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "defaultValue":
      case "defaultChecked":
      case "innerHTML":
      case "ref":
        break;
      case "autoFocus":
        break;
      case "xlinkHref":
        if (s == null || typeof s == "function" || typeof s == "boolean" || typeof s == "symbol") {
          e.removeAttribute("xlink:href");
          break;
        }
        n = cr(s), e.setAttributeNS(
          "http://www.w3.org/1999/xlink",
          "xlink:href",
          n
        );
        break;
      case "contentEditable":
      case "spellCheck":
      case "draggable":
      case "value":
      case "autoReverse":
      case "externalResourcesRequired":
      case "focusable":
      case "preserveAlpha":
        s != null && typeof s != "function" && typeof s != "symbol" ? e.setAttribute(n, s) : e.removeAttribute(n);
        break;
      case "inert":
      case "allowFullScreen":
      case "async":
      case "autoPlay":
      case "controls":
      case "credentialless":
      case "default":
      case "defer":
      case "disabled":
      case "disablePictureInPicture":
      case "disableRemotePlayback":
      case "formNoValidate":
      case "hidden":
      case "loop":
      case "noModule":
      case "noValidate":
      case "open":
      case "playsInline":
      case "readOnly":
      case "required":
      case "reversed":
      case "scoped":
      case "seamless":
      case "itemScope":
        s && typeof s != "function" && typeof s != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
        break;
      case "capture":
      case "download":
        s === !0 ? e.setAttribute(n, "") : s !== !1 && s != null && typeof s != "function" && typeof s != "symbol" ? e.setAttribute(n, s) : e.removeAttribute(n);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        s != null && typeof s != "function" && typeof s != "symbol" && !isNaN(s) && 1 <= s ? e.setAttribute(n, s) : e.removeAttribute(n);
        break;
      case "rowSpan":
      case "start":
        s == null || typeof s == "function" || typeof s == "symbol" || isNaN(s) ? e.removeAttribute(n) : e.setAttribute(n, s);
        break;
      case "popover":
        Se("beforetoggle", e), Se("toggle", e), rr(e, "popover", s);
        break;
      case "xlinkActuate":
        Xn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          s
        );
        break;
      case "xlinkArcrole":
        Xn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          s
        );
        break;
      case "xlinkRole":
        Xn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          s
        );
        break;
      case "xlinkShow":
        Xn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          s
        );
        break;
      case "xlinkTitle":
        Xn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          s
        );
        break;
      case "xlinkType":
        Xn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          s
        );
        break;
      case "xmlBase":
        Xn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          s
        );
        break;
      case "xmlLang":
        Xn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          s
        );
        break;
      case "xmlSpace":
        Xn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          s
        );
        break;
      case "is":
        rr(e, "is", s);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N")
          n = iw.get(n) || n, rr(e, n, s);
        else return;
    }
    Me = !0;
  }
  function jf(e, t, n, s, o, c) {
    switch (n) {
      case "style":
        wm(e, s, c);
        return;
      case "dangerouslySetInnerHTML":
        if (s != null) {
          if (typeof s != "object" || !("__html" in s))
            throw Error(l(61));
          if (n = s.__html, n != null) {
            if (o.children != null) throw Error(l(60));
            c?.__html !== n && (e.innerHTML = n);
          }
        }
        break;
      case "children":
        if (typeof s == "string") _i(e, s);
        else if (typeof s == "number" || typeof s == "bigint")
          _i(e, "" + s);
        else return;
        break;
      case "onScroll":
        s != null && Se("scroll", e);
        return;
      case "onScrollEnd":
        s != null && Se("scrollend", e);
        return;
      case "onClick":
        s != null && (e.onclick = Nn);
        return;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "innerHTML":
      case "ref":
        return;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!fm.hasOwnProperty(n))
          e: {
            if (n[0] === "o" && n[1] === "n" && (o = n.endsWith("Capture"), c = n.slice(2, o ? n.length - 7 : void 0), t = e[At] || null, t = t != null ? t[n] : null, typeof t == "function" && e.removeEventListener(c, t, o), typeof s == "function")) {
              typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(c, s, o);
              break e;
            }
            Me = !0, n in e ? e[n] = s : s === !0 ? e.setAttribute(n, "") : rr(e, n, s);
          }
        return;
    }
    Me = !0;
  }
  function vt(e, t, n) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "img":
        Se("error", e), Se("load", e);
        var s = !1, o = !1, c;
        for (c in n)
          if (n.hasOwnProperty(c)) {
            var p = n[c];
            if (p != null)
              switch (c) {
                case "src":
                  s = !0;
                  break;
                case "srcSet":
                  o = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(l(137, t));
                default:
                  Ve(e, t, c, p, n, null);
              }
          }
        o && Ve(e, t, "srcSet", n.srcSet, n, null), s && Ve(e, t, "src", n.src, n, null);
        return;
      case "input":
        Se("invalid", e);
        var b = c = p = o = null, S = null, M = null;
        for (s in n)
          if (n.hasOwnProperty(s)) {
            var D = n[s];
            if (D != null)
              switch (s) {
                case "name":
                  o = D;
                  break;
                case "type":
                  p = D;
                  break;
                case "checked":
                  S = D;
                  break;
                case "defaultChecked":
                  M = D;
                  break;
                case "value":
                  c = D;
                  break;
                case "defaultValue":
                  b = D;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (D != null)
                    throw Error(l(137, t));
                  break;
                default:
                  Ve(e, t, s, D, n, null);
              }
          }
        vm(
          e,
          c,
          b,
          S,
          M,
          p,
          o,
          !1
        );
        return;
      case "select":
        Se("invalid", e), s = p = c = null;
        for (o in n)
          if (n.hasOwnProperty(o) && (b = n[o], b != null))
            switch (o) {
              case "value":
                c = b;
                break;
              case "defaultValue":
                p = b;
                break;
              case "multiple":
                s = b;
              default:
                Ve(e, t, o, b, n, null);
            }
        t = c, n = p, e.multiple = !!s, t != null ? Ei(e, !!s, t, !1) : n != null && Ei(e, !!s, n, !0);
        return;
      case "textarea":
        Se("invalid", e), c = o = s = null;
        for (p in n)
          if (n.hasOwnProperty(p) && (b = n[p], b != null))
            switch (p) {
              case "value":
                s = b;
                break;
              case "defaultValue":
                o = b;
                break;
              case "children":
                c = b;
                break;
              case "dangerouslySetInnerHTML":
                if (b != null) throw Error(l(91));
                break;
              default:
                Ve(e, t, p, b, n, null);
            }
        xm(e, s, o, c);
        return;
      case "option":
        for (S in n)
          n.hasOwnProperty(S) && (s = n[S], s != null) && (S === "selected" ? e.selected = s && typeof s != "function" && typeof s != "symbol" : Ve(e, t, S, s, n, null));
        return;
      case "dialog":
        Se("beforetoggle", e), Se("toggle", e), Se("cancel", e), Se("close", e);
        break;
      case "iframe":
      case "object":
        Se("load", e);
        break;
      case "video":
      case "audio":
        for (s = 0; s < pl.length; s++)
          Se(pl[s], e);
        break;
      case "image":
        Se("error", e), Se("load", e);
        break;
      case "details":
        Se("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        Se("error", e), Se("load", e);
      case "area":
      case "base":
      case "br":
      case "col":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "track":
      case "wbr":
      case "menuitem":
        for (M in n)
          if (n.hasOwnProperty(M) && (s = n[M], s != null))
            switch (M) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(l(137, t));
              default:
                Ve(e, t, M, s, n, null);
            }
        return;
      default:
        if (Nc(t)) {
          for (D in n)
            n.hasOwnProperty(D) && (s = n[D], s !== void 0 && jf(
              e,
              t,
              D,
              s,
              n,
              void 0
            ));
          return;
        }
    }
    for (b in n)
      n.hasOwnProperty(b) && (s = n[b], s != null && Ve(e, t, b, s, n, null));
  }
  var H2 = {};
  function q2(e, t, n, s) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "input":
        var o = null, c = null, p = null, b = null, S = null, M = null, D = null;
        for (R in n) {
          var B = n[R];
          if (n.hasOwnProperty(R) && B != null)
            switch (R) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                S = B;
              default:
                s.hasOwnProperty(R) || Ve(e, t, R, null, s, B);
            }
        }
        for (var E in s) {
          var R = s[E];
          if (B = n[E], s.hasOwnProperty(E) && (R != null || B != null))
            switch (E) {
              case "type":
                R !== B && (Me = !0), c = R;
                break;
              case "name":
                R !== B && (Me = !0), o = R;
                break;
              case "checked":
                R !== B && (Me = !0), M = R;
                break;
              case "defaultChecked":
                R !== B && (Me = !0), D = R;
                break;
              case "value":
                R !== B && (Me = !0), p = R;
                break;
              case "defaultValue":
                R !== B && (Me = !0), b = R;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (R != null)
                  throw Error(l(137, t));
                break;
              default:
                R !== B && Ve(
                  e,
                  t,
                  E,
                  R,
                  s,
                  B
                );
            }
        }
        Tc(
          e,
          p,
          b,
          S,
          M,
          D,
          c,
          o
        );
        return;
      case "select":
        R = p = b = E = null;
        for (c in n)
          if (S = n[c], n.hasOwnProperty(c) && S != null)
            switch (c) {
              case "value":
                break;
              case "multiple":
                R = S;
              default:
                s.hasOwnProperty(c) || Ve(
                  e,
                  t,
                  c,
                  null,
                  s,
                  S
                );
            }
        for (o in s)
          if (c = s[o], S = n[o], s.hasOwnProperty(o) && (c != null || S != null))
            switch (o) {
              case "value":
                c !== S && (Me = !0), E = c;
                break;
              case "defaultValue":
                c !== S && (Me = !0), b = c;
                break;
              case "multiple":
                c !== S && (Me = !0), p = c;
              default:
                c !== S && Ve(
                  e,
                  t,
                  o,
                  c,
                  s,
                  S
                );
            }
        t = b, n = p, s = R, E != null ? Ei(e, !!n, E, !1) : !!s != !!n && (t != null ? Ei(e, !!n, t, !0) : Ei(e, !!n, n ? [] : "", !1));
        return;
      case "textarea":
        R = E = null;
        for (b in n)
          if (o = n[b], n.hasOwnProperty(b) && o != null && !s.hasOwnProperty(b))
            switch (b) {
              case "value":
                break;
              case "children":
                break;
              default:
                Ve(e, t, b, null, s, o);
            }
        for (p in s)
          if (o = s[p], c = n[p], s.hasOwnProperty(p) && (o != null || c != null))
            switch (p) {
              case "value":
                o !== c && (Me = !0), E = o;
                break;
              case "defaultValue":
                o !== c && (Me = !0), R = o;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (o != null) throw Error(l(91));
                break;
              default:
                o !== c && Ve(e, t, p, o, s, c);
            }
        ym(e, E, R);
        return;
      case "option":
        for (var J in n)
          E = n[J], n.hasOwnProperty(J) && E != null && !s.hasOwnProperty(J) && (J === "selected" ? e.selected = !1 : Ve(
            e,
            t,
            J,
            null,
            s,
            E
          ));
        for (S in s)
          E = s[S], R = n[S], s.hasOwnProperty(S) && E !== R && (E != null || R != null) && (S === "selected" ? (E !== R && (Me = !0), e.selected = E && typeof E != "function" && typeof E != "symbol") : Ve(
            e,
            t,
            S,
            E,
            s,
            R
          ));
        return;
      case "img":
      case "link":
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
      case "menuitem":
        for (var ee in n)
          E = n[ee], n.hasOwnProperty(ee) && E != null && !s.hasOwnProperty(ee) && Ve(e, t, ee, null, s, E);
        for (M in s)
          if (E = s[M], R = n[M], s.hasOwnProperty(M) && E !== R && (E != null || R != null))
            switch (M) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (E != null)
                  throw Error(l(137, t));
                break;
              default:
                Ve(
                  e,
                  t,
                  M,
                  E,
                  s,
                  R
                );
            }
        return;
      default:
        if (Nc(t)) {
          for (var ye in n)
            E = n[ye], n.hasOwnProperty(ye) && E !== void 0 && !s.hasOwnProperty(ye) && jf(
              e,
              t,
              ye,
              void 0,
              s,
              E
            );
          for (D in s)
            E = s[D], R = n[D], !s.hasOwnProperty(D) || E === R || E === void 0 && R === void 0 || jf(
              e,
              t,
              D,
              E,
              s,
              R
            );
          return;
        }
    }
    for (var _ in n)
      E = n[_], n.hasOwnProperty(_) && E != null && !s.hasOwnProperty(_) && Ve(e, t, _, null, s, E);
    for (B in s)
      E = s[B], R = n[B], !s.hasOwnProperty(B) || E === R || E == null && R == null || Ve(e, t, B, E, s, R);
  }
  function Ag(e) {
    switch (e) {
      case "css":
      case "script":
      case "font":
      case "img":
      case "image":
      case "input":
      case "link":
        return !0;
      default:
        return !1;
    }
  }
  function Y2() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), s = 0; s < n.length; s++) {
        var o = n[s], c = o.transferSize, p = o.initiatorType, b = o.duration;
        if (c && b && Ag(p)) {
          for (p = 0, b = o.responseEnd, s += 1; s < n.length; s++) {
            var S = n[s], M = S.startTime;
            if (M > b) break;
            var D = S.transferSize, B = S.initiatorType;
            D && Ag(B) && (S = S.responseEnd, p += D * (S < b ? 1 : (b - M) / (S - M)));
          }
          if (--s, t += 8 * (c + p) / (o.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var Nf = null, kf = null;
  function vl(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function Eg(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function _g(e, t) {
    if (e === 0)
      switch (t) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
    return e === 1 && t === "foreignObject" ? 0 : e;
  }
  function Mg(e, t, n, s) {
    return n = vl(
      n
    ).createElement(e), n[dt] = s, n[At] = t, vt(n, e, t), st(n), n;
  }
  function Af(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var Ef = null;
  function G2() {
    var e = window.event;
    return e && e.type === "popstate" ? e === Ef ? !1 : (Ef = e, !0) : (Ef = null, !1);
  }
  var _f = typeof setTimeout == "function" ? setTimeout : void 0, X2 = typeof clearTimeout == "function" ? clearTimeout : void 0, Cg = typeof Promise == "function" ? Promise : void 0, zg = typeof requestAnimationFrame == "function" ? requestAnimationFrame : _f, $2 = typeof queueMicrotask == "function" ? queueMicrotask : typeof Cg < "u" ? function(e) {
    return Cg.resolve(null).then(e).catch(Z2);
  } : _f;
  function Z2(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function Ca(e) {
    return e === "head";
  }
  function Og(e, t) {
    var n = t, s = 0;
    do {
      var o = n.nextSibling;
      if (e.removeChild(n), o && o.nodeType === 8)
        if (n = o.data, n === "/$" || n === "/&") {
          if (s === 0) {
            e.removeChild(o), ds(t);
            return;
          }
          s--;
        } else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&")
          s++;
        else if (n === "html")
          Uf(
            e.ownerDocument.documentElement
          );
        else if (n === "head") {
          n = e.ownerDocument.head, Uf(n);
          for (var c = n.firstChild; c; ) {
            var p = c.nextSibling, b = c.nodeName;
            c[Ds] || b === "SCRIPT" || b === "STYLE" || b === "LINK" && c.rel.toLowerCase() === "stylesheet" || n.removeChild(c), c = p;
          }
        } else
          n === "body" && Uf(e.ownerDocument.body);
      n = o;
    } while (n);
    ds(t);
  }
  function Rg(e, t) {
    var n = e;
    e = 0;
    do {
      var s = n.nextSibling;
      if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), s && s.nodeType === 8)
        if (n = s.data, n === "/$") {
          if (e === 0) break;
          e--;
        } else
          n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
      n = s;
    } while (n);
  }
  function Dg(e, t, n) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), n = getComputedStyle(e), n.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var s = 1;
      else
        for (var o = s = 0; o < t.length; o++) {
          var c = t[o];
          0 < c.width && 0 < c.height && s++;
        }
      s === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
    }
  }
  function Vg(e, t) {
    e = e.style, t = t.style;
    var n = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, n = t.margin, n != null ? e.margin = n : (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function K2(e, t, n) {
    return n = n.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
    };
  }
  function Mf(e) {
    var t = e.getBoundingClientRect(), n = getComputedStyle(e);
    return K2(t, n, e);
  }
  function Q2(e) {
    return e.documentElement.clientHeight;
  }
  function P2(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function J2(e, t, n, s, o, c, p, b, S) {
    var M = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var D = M.startViewTransition({
        update: function() {
          var E = M.defaultView, R = E.navigation && E.navigation.transition, J = M.fonts.status;
          s();
          var ee = [];
          if (J === "loaded" && (Q2(M), M.fonts.status === "loading" && ee.push(M.fonts.ready)), J = ee.length, e !== null)
            for (var ye = e.suspenseyImages, _ = 0, j = 0; j < ye.length; j++) {
              var z = ye[j];
              if (!z.complete) {
                var L = z.getBoundingClientRect();
                if (0 < L.bottom && 0 < L.right && L.top < E.innerHeight && L.left < E.innerWidth) {
                  if (_ += av(z), _ > xo) {
                    ee.length = J;
                    break;
                  }
                  z = new Promise(
                    P2.bind(z)
                  ), ee.push(z);
                }
              }
            }
          if (0 < ee.length)
            return E = Promise.race([
              Promise.all(ee),
              new Promise(function(W) {
                return setTimeout(W, 500);
              })
            ]).then(o, o), (R ? Promise.allSettled([R.finished, E]) : E).then(c, c);
          if (o(), R)
            return R.finished.then(
              c,
              c
            );
          c();
        },
        types: n
      });
      M.__reactViewTransition = D;
      var B = [];
      return D.ready.then(
        function() {
          for (var E = M.documentElement.getAnimations({
            subtree: !0
          }), R = 0; R < E.length; R++) {
            var J = E[R], ee = J.effect, ye = ee.pseudoElement;
            if (ye != null && ye.startsWith("::view-transition")) {
              B.push(J), J = ee.getKeyframes();
              for (var _ = ye = void 0, j = !0, z = 0; z < J.length; z++) {
                var L = J[z], W = L.width;
                if (ye === void 0) ye = W;
                else if (ye !== W) {
                  j = !1;
                  break;
                }
                if (W = L.height, _ === void 0) _ = W;
                else if (_ !== W) {
                  j = !1;
                  break;
                }
                delete L.width, delete L.height, L.transform === "none" && delete L.transform;
              }
              j && ye !== void 0 && _ !== void 0 && (ee.setKeyframes(J), j = getComputedStyle(
                ee.target,
                ee.pseudoElement
              ), j.width !== ye || j.height !== _) && (j = J[0], j.width = ye, j.height = _, j = J[J.length - 1], j.width = ye, j.height = _, ee.setKeyframes(J));
            }
          }
          p();
        },
        function(E) {
          M.__reactViewTransition === D && (M.__reactViewTransition = null);
          try {
            typeof E == "object" && E !== null && E.name === "InvalidStateError" && (E.message === "View transition was skipped because document visibility state is hidden." || E.message === "Skipping view transition because document visibility state has become hidden." || E.message === "Skipping view transition because viewport size changed." || E.message === "Transition was aborted because of invalid state") && (E = null), E !== null && S(E);
          } finally {
            s(), o(), p();
          }
        }
      ), D.finished.finally(function() {
        for (var E = 0; E < B.length; E++)
          B[E].cancel();
        M.__reactViewTransition === D && (M.__reactViewTransition = null), b();
      }), D;
    } catch {
      return s(), o(), p(), null;
    }
  }
  function fi(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  fi.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : K({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, fi.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), s = [], o = 0; o < n.length; o++) {
      var c = n[o].effect;
      c !== null && c.target === e && c.pseudoElement === t && s.push(n[o]);
    }
    return s;
  }, fi.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function Ug(e) {
    return {
      name: e,
      group: new fi("group", e),
      imagePair: new fi("image-pair", e),
      old: new fi("old", e),
      new: new fi("new", e)
    };
  }
  function Xt(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  Xt.prototype.addEventListener = function(e, t, n) {
    var s = null, o = null;
    if (!(n != null && typeof n != "boolean" && (s = n.signal || null, s !== null && s.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var c = this._eventListeners;
      if (Bg(c, e, t, n) === -1) {
        var p = this, b = t;
        n != null && typeof n != "boolean" && n.once === !0 && (b = function(S) {
          p.removeEventListener(
            e,
            t,
            n
          ), typeof t == "function" ? t.call(this, S) : t.handleEvent(S);
        }), s !== null && (o = p.removeEventListener.bind(
          p,
          e,
          t,
          n
        ), s.addEventListener("abort", o, { once: !0 }), o = s.removeEventListener.bind(s, "abort", o)), s = ls(n), c.push({
          type: e,
          listener: t,
          optionsOrUseCapture: n,
          attachedListener: b,
          cleanup: o
        }), g(
          this._fragmentFiber.child,
          !1,
          F2,
          e,
          b,
          s
        );
      }
      this._eventListeners = c;
    }
  };
  function F2(e, t, n, s) {
    return C(e).addEventListener(
      t,
      n,
      s
    ), !1;
  }
  Xt.prototype.removeEventListener = function(e, t, n) {
    var s = this._eventListeners;
    if (s !== null && (t = Bg(
      s,
      e,
      t,
      n
    ), t !== -1)) {
      var o = s[t];
      n = o.attachedListener;
      var c = o.cleanup;
      o = ls(o.optionsOrUseCapture), g(
        this._fragmentFiber.child,
        !1,
        W2,
        e,
        n,
        o
      ), s.splice(t, 1), c !== null && c();
    }
  };
  function W2(e, t, n, s) {
    return C(e).removeEventListener(
      t,
      n,
      s
    ), !1;
  }
  function ls(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function Lg(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function Bg(e, t, n, s) {
    if (e.length === 0) return -1;
    s = Lg(s);
    for (var o = 0; o < e.length; o++) {
      var c = e[o];
      if (c.type === t && c.listener === n && Lg(c.optionsOrUseCapture) === s)
        return o;
    }
    return -1;
  }
  Xt.prototype.dispatchEvent = function(e) {
    var t = w(
      this._fragmentFiber
    );
    if (t === null) return !0;
    t = C(t);
    var n = this._eventListeners;
    if (n !== null && 0 < n.length || !e.bubbles) {
      var s = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (n)
        for (var o = 0; o < n.length; o++) {
          var c = n[o];
          s.addEventListener(
            c.type,
            c.attachedListener,
            ls(c.optionsOrUseCapture)
          );
        }
      if (t.appendChild(s), e = s.dispatchEvent(e), n)
        for (o = 0; o < n.length; o++)
          c = n[o], s.removeEventListener(
            c.type,
            c.attachedListener,
            ls(c.optionsOrUseCapture)
          );
      return t.removeChild(s), e;
    }
    return t.dispatchEvent(e);
  }, Xt.prototype.focus = function(e) {
    g(
      this._fragmentFiber.child,
      !0,
      Hg,
      e,
      void 0,
      void 0
    );
  };
  function Hg(e, t) {
    return e.tag === 6 ? !1 : (e = C(e), uS(e, t));
  }
  Xt.prototype.focusLast = function(e) {
    var t = [];
    g(
      this._fragmentFiber.child,
      !0,
      Cf,
      t,
      void 0,
      void 0
    );
    for (var n = t.length - 1; 0 <= n && !Hg(t[n], e); n--) ;
  };
  function Cf(e, t) {
    return t.push(e), !1;
  }
  Xt.prototype.blur = function() {
    var e = w(
      this._fragmentFiber
    );
    e !== null && (e = C(e), e = vl(e).activeElement, e !== null && g(
      this._fragmentFiber.child,
      !1,
      I2,
      e,
      void 0,
      void 0
    ));
  };
  function I2(e, t) {
    return e.tag === 6 ? !1 : (e = C(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  Xt.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), g(
      this._fragmentFiber.child,
      !1,
      eS,
      e,
      void 0,
      void 0
    );
  };
  function eS(e, t) {
    return e.tag === 6 || (e = C(e), t.observe(e)), !1;
  }
  Xt.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), g(
        this._fragmentFiber.child,
        !1,
        tS,
        e,
        void 0,
        void 0
      );
      for (var n = t = 0; n < dn.length; n++) {
        var s = dn[n];
        s.fragmentInstance === this && s.observer === e ? e.unobserve(s.instance) : dn[t++] = s;
      }
      dn.length = t;
    }
  };
  function tS(e, t) {
    return e.tag === 6 || (e = C(e), t.unobserve(e)), !1;
  }
  var dn = [], zf = !1;
  function nS(e, t, n) {
    dn.push({
      fragmentInstance: e,
      observer: t,
      instance: n
    }), zf || (zf = !0, fS(function() {
      zf = !1;
      var s = dn;
      dn = [];
      for (var o = 0; o < s.length; o++) {
        var c = s[o];
        c.observer.unobserve(c.instance);
      }
    }));
  }
  Xt.prototype.getClientRects = function() {
    var e = [];
    return g(
      this._fragmentFiber.child,
      !1,
      aS,
      e,
      void 0,
      void 0
    ), e;
  };
  function aS(e, t) {
    if (e.tag === 6) {
      e = e.stateNode;
      var n = e.ownerDocument.createRange();
      n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
    } else
      e = C(e), t.push.apply(t, e.getClientRects());
    return !1;
  }
  Xt.prototype.getRootNode = function(e) {
    var t = w(
      this._fragmentFiber
    );
    return t === null ? this : C(t).getRootNode(e);
  }, Xt.prototype.compareDocumentPosition = function(e) {
    var t = w(
      this._fragmentFiber
    );
    if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var n = [];
    g(
      this._fragmentFiber.child,
      !1,
      Cf,
      n,
      void 0,
      void 0
    );
    var s = C(t);
    if (n.length === 0) {
      if (n = s, T(this._fragmentFiber)) {
        e: {
          for (t = this._fragmentFiber.return; t !== null; ) {
            if (t.tag === 4) {
              t = t.stateNode.containerInfo;
              break e;
            }
            if (t.tag === 3 || t.tag === 5 || t.tag === 27)
              break;
            t = t.return;
          }
          t = null;
        }
        t != null && (n = t);
      }
      t = this._fragmentFiber;
      var o = s = n.compareDocumentPosition(e);
      return n === e ? o = Node.DOCUMENT_POSITION_CONTAINS : s & Node.DOCUMENT_POSITION_CONTAINED_BY && (n = A(t)[1], n === null ? o = Node.DOCUMENT_POSITION_PRECEDING : (e = C(n).compareDocumentPosition(
        e
      ), o = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), o |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = C(n[0]), o = C(n[n.length - 1]);
    var c = T(this._fragmentFiber) ? t.parentElement : s;
    if (c == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    s = c.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, c = c.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var p = t.compareDocumentPosition(e), b = o.compareDocumentPosition(e), S = p & Node.DOCUMENT_POSITION_CONTAINED_BY || b & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return b = s && c && p & Node.DOCUMENT_POSITION_FOLLOWING && b & Node.DOCUMENT_POSITION_PRECEDING, t = s && t === e || c && o === e || S || b ? Node.DOCUMENT_POSITION_CONTAINED_BY : !s && t === e || !c && o === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : p, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || iS(
      t,
      this._fragmentFiber,
      n[0],
      n[n.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function iS(e, t, n, s, o) {
    var c = Xa(o);
    if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (n = !!c)
        e: {
          for (; c !== null; ) {
            if (c.tag === 7 && (c === t || c.alternate === t)) {
              n = !0;
              break e;
            }
            c = c.return;
          }
          n = !1;
        }
      return n;
    }
    if (e & Node.DOCUMENT_POSITION_CONTAINS) {
      if (c === null)
        return c = o.ownerDocument, o === c || o === c.documentElement || o === c.body;
      e: {
        for (c = t, t = w(t); c !== null; ) {
          if (!(c.tag !== 5 && c.tag !== 3 && c.tag !== 27 || c !== t && c.alternate !== t)) {
            c = !0;
            break e;
          }
          c = c.return;
        }
        c = !1;
      }
      return c;
    }
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!c) && !(t = c === n) && (t = G(
      n,
      c,
      Z
    ), t === null ? t = !1 : (g(
      t,
      !0,
      U,
      c,
      n
    ), c = V, V = null, t = c !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!c) && !(t = c === s) && (t = G(
      s,
      c,
      Z
    ), t === null ? t = !1 : (g(
      t,
      !0,
      H,
      c,
      s
    ), c = V, q = V = null, t = c !== null)), t) : !1;
  }
  function qg(e, t) {
    var n = e.ownerDocument.createRange();
    n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(
      window.scrollX + e.left,
      t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight
    );
  }
  Xt.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(l(566));
    var t = [];
    g(
      this._fragmentFiber.child,
      !1,
      Cf,
      t,
      void 0,
      void 0
    );
    var n = e !== !1;
    if (t.length === 0) {
      var s = A(
        this._fragmentFiber
      );
      if (s = n ? s[1] || s[0] || w(this._fragmentFiber) : s[0] || s[1], s === null) return;
      if (s.tag === 6) {
        e = C(s), qg(e, n);
        return;
      }
      if (s = C(s), s.nodeType !== 9) {
        if (s.nodeType === 11) {
          n = "host" in s ? s.host : null, n !== null && n.scrollIntoView(e);
          return;
        }
        s.scrollIntoView(e);
      }
    }
    for (s = n ? t.length - 1 : 0; s !== (n ? -1 : t.length); ) {
      var o = t[s];
      o.tag === 6 ? (o = C(o), qg(o, n)) : C(o).scrollIntoView(e), s += n ? -1 : 1;
    }
  };
  function sS(e, t) {
    return e = C(e), Yg(e, t), !1;
  }
  function Yg(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function Gg(e, t) {
    var n = t._eventListeners;
    if (n !== null)
      for (var s = 0; s < n.length; s++) {
        var o = n[s];
        e.addEventListener(
          o.type,
          o.attachedListener,
          ls(o.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(c) {
      for (var p = 0, b = 0; b < dn.length; b++) {
        var S = dn[b];
        (S.fragmentInstance !== t || S.observer !== c || S.instance !== e) && (dn[p++] = S);
      }
      dn.length = p, c.observe(e);
    }), Yg(e, t));
  }
  function lS(e, t) {
    var n = t._eventListeners;
    if (n !== null)
      for (var s = 0; s < n.length; s++) {
        var o = n[s];
        e.removeEventListener(
          o.type,
          o.attachedListener,
          ls(o.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(c) {
      typeof c.rootMargin == "string" ? nS(
        t,
        c,
        e
      ) : c.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function Of(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var n = t;
      switch (t = t.nextSibling, n.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          Of(n), lr(n);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (n.rel.toLowerCase() === "stylesheet") continue;
      }
      e.removeChild(n);
    }
  }
  function rS(e, t, n, s) {
    for (; e.nodeType === 1; ) {
      var o = n;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!s && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (s) {
        if (!e[Ds])
          switch (t) {
            case "meta":
              if (!e.hasAttribute("itemprop")) break;
              return e;
            case "link":
              if (c = e.getAttribute("rel"), c === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (c !== o.rel || e.getAttribute("href") !== (o.href == null || o.href === "" ? null : o.href) || e.getAttribute("crossorigin") !== (o.crossOrigin == null ? null : o.crossOrigin) || e.getAttribute("title") !== (o.title == null ? null : o.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (c = e.getAttribute("src"), (c !== (o.src == null ? null : o.src) || e.getAttribute("type") !== (o.type == null ? null : o.type) || e.getAttribute("crossorigin") !== (o.crossOrigin == null ? null : o.crossOrigin)) && c && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var c = o.name == null ? null : "" + o.name;
        if (o.type === "hidden" && e.getAttribute("name") === c)
          return e;
      } else return e;
      if (e = en(e.nextSibling), e === null) break;
    }
    return null;
  }
  function oS(e, t, n) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = en(e.nextSibling), e === null)) return null;
    return e;
  }
  function Xg(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = en(e.nextSibling), e === null)) return null;
    return e;
  }
  function Rf(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function Df(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function cS(e, t) {
    var n = e.ownerDocument;
    if (e.data === "$~") e._reactRetry = t;
    else if (e.data !== "$?" || n.readyState !== "loading")
      t();
    else {
      var s = function() {
        t(), n.removeEventListener("DOMContentLoaded", s);
      };
      n.addEventListener("DOMContentLoaded", s), e._reactRetry = s;
    }
  }
  function en(e) {
    for (; e != null; e = e.nextSibling) {
      var t = e.nodeType;
      if (t === 1 || t === 3) break;
      if (t === 8) {
        if (t = e.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F")
          break;
        if (t === "/$" || t === "/&") return null;
      }
    }
    return e;
  }
  var Vf = null;
  function $g(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "/$" || n === "/&") {
          if (t === 0)
            return en(e.nextSibling);
          t--;
        } else
          n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function Zg(e) {
    e = e.previousSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&") {
          if (t === 0) return e;
          t--;
        } else n !== "/$" && n !== "/&" || t++;
      }
      e = e.previousSibling;
    }
    return null;
  }
  function uS(e, t) {
    function n() {
      s = !0;
    }
    if (e.ownerDocument.activeElement === e) return !0;
    var s = !1;
    try {
      e.ownerDocument.addEventListener("focus", n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
    } finally {
      e.ownerDocument.removeEventListener("focus", n, !0);
    }
    return s;
  }
  function fS(e) {
    zg(function() {
      zg(function(t) {
        return e(t);
      });
    });
  }
  function Kg(e, t, n) {
    switch (t = vl(n), e) {
      case "html":
        if (e = t.documentElement, !e) throw Error(l(452));
        return e;
      case "head":
        if (e = t.head, !e) throw Error(l(453));
        return e;
      case "body":
        if (e = t.body, !e) throw Error(l(454));
        return e;
      default:
        throw Error(l(451));
    }
  }
  function Qg(e, t, n) {
    for (var s in n) {
      var o = n[s];
      n.hasOwnProperty(s) && o != null && Ve(e, t, s, null, H2, o);
    }
    n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === Nn && (e.onclick = null), lr(e);
  }
  function Uf(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    lr(e);
  }
  var tn = /* @__PURE__ */ new Map(), Pg = /* @__PURE__ */ new Set();
  function yl(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var aa = fe.d;
  fe.d = {
    f: dS,
    r: hS,
    D: mS,
    C: pS,
    L: gS,
    m: vS,
    X: xS,
    S: yS,
    M: bS
  };
  function dS() {
    var e = aa.f(), t = co();
    return e || t;
  }
  function hS(e) {
    var t = Ni(e);
    t !== null && t.tag === 5 && t.type === "form" ? Fp(t) : aa.r(e);
  }
  var rs = typeof document > "u" ? null : document;
  function Jg(e, t, n) {
    var s = rs;
    if (s && typeof t == "string" && t) {
      var o = Kt(t);
      o = 'link[rel="' + e + '"][href="' + o + '"]', typeof n == "string" && (o += '[crossorigin="' + n + '"]'), Pg.has(o) || (Pg.add(o), e = { rel: e, crossOrigin: n, href: t }, s.querySelector(o) === null && (t = s.createElement("link"), vt(t, "link", e), st(t), s.head.appendChild(t)));
    }
  }
  function mS(e) {
    aa.D(e), Jg("dns-prefetch", e, null);
  }
  function pS(e, t) {
    aa.C(e, t), Jg("preconnect", e, t);
  }
  function gS(e, t, n) {
    aa.L(e, t, n);
    var s = rs;
    if (s && e && t) {
      var o = 'link[rel="preload"][as="' + Kt(t) + '"]';
      t === "image" && n && n.imageSrcSet ? (o += '[imagesrcset="' + Kt(
        n.imageSrcSet
      ) + '"]', typeof n.imageSizes == "string" && (o += '[imagesizes="' + Kt(
        n.imageSizes
      ) + '"]')) : o += '[href="' + Kt(e) + '"]';
      var c = o;
      switch (t) {
        case "style":
          c = os(e);
          break;
        case "script":
          c = cs(e);
      }
      if (!(tn.has(c) || (e = K(
        {
          rel: "preload",
          href: t === "image" && n && n.imageSrcSet ? void 0 : e,
          as: t
        },
        n
      ), tn.set(c, e), s.querySelector(o) !== null || t === "style" && s.querySelector(xl(c)) || t === "script" && s.querySelector(bl(c))))) {
        var p = s.createElement("link");
        vt(p, "link", e), t === "style" && (p[sr] = !0, p.onload = p.onerror = function() {
          cm(p);
        }), st(p), s.head.appendChild(p);
      }
    }
  }
  function vS(e, t) {
    aa.m(e, t);
    var n = rs;
    if (n && e) {
      var s = t && typeof t.as == "string" ? t.as : "script", o = 'link[rel="modulepreload"][as="' + Kt(s) + '"][href="' + Kt(e) + '"]', c = o;
      switch (s) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          c = cs(e);
      }
      if (!tn.has(c) && (e = K({ rel: "modulepreload", href: e }, t), tn.set(c, e), n.querySelector(o) === null)) {
        switch (s) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (n.querySelector(bl(c)))
              return;
        }
        s = n.createElement("link"), vt(s, "link", e), st(s), n.head.appendChild(s);
      }
    }
  }
  function yS(e, t, n) {
    aa.S(e, t, n);
    var s = rs;
    if (s && e) {
      var o = ki(s).hoistableStyles, c = os(e);
      t = t || "default";
      var p = o.get(c);
      if (!p) {
        var b = { loading: 0, preload: null };
        if (p = s.querySelector(
          xl(c)
        ))
          b.loading = 5;
        else {
          e = K(
            { rel: "stylesheet", href: e, "data-precedence": t },
            n
          ), (n = tn.get(c)) && Lf(e, n);
          var S = p = s.createElement("link");
          st(S), vt(S, "link", e), S._p = new Promise(function(M, D) {
            S.onload = M, S.onerror = D;
          }), S.addEventListener("load", function() {
            b.loading |= 1;
          }), S.addEventListener("error", function() {
            b.loading |= 2;
          }), b.loading |= 4, vo(p, t, s);
        }
        p = {
          type: "stylesheet",
          instance: p,
          count: 1,
          state: b
        }, o.set(c, p);
      }
    }
  }
  function xS(e, t) {
    aa.X(e, t);
    var n = rs;
    if (n && e) {
      var s = ki(n).hoistableScripts, o = cs(e), c = s.get(o);
      c || (c = n.querySelector(bl(o)), c || (e = K({ src: e, async: !0 }, t), (t = tn.get(o)) && Bf(e, t), c = n.createElement("script"), st(c), vt(c, "link", e), n.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, s.set(o, c));
    }
  }
  function bS(e, t) {
    aa.M(e, t);
    var n = rs;
    if (n && e) {
      var s = ki(n).hoistableScripts, o = cs(e), c = s.get(o);
      c || (c = n.querySelector(bl(o)), c || (e = K({ src: e, async: !0, type: "module" }, t), (t = tn.get(o)) && Bf(e, t), c = n.createElement("script"), st(c), vt(c, "link", e), n.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, s.set(o, c));
    }
  }
  function Fg(e, t, n, s) {
    var o = (o = oa.current) ? yl(o) : null;
    if (!o) throw Error(l(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof n.precedence == "string" && typeof n.href == "string" ? (n = os(n.href), t = ki(
          o
        ).hoistableStyles, s = t.get(n), s || (s = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, t.set(n, s)), s) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
          e = os(n.href);
          var c = ki(
            o
          ).hoistableStyles, p = c.get(e);
          if (p || (o = o.ownerDocument || o, p = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, c.set(e, p), (c = o.querySelector(
            xl(e)
          )) ? c._p || (p.instance = c, p.state.loading = 5) : (c = tn.get(e), c || (c = {
            rel: "preload",
            as: "style",
            href: n.href,
            crossOrigin: n.crossOrigin,
            integrity: n.integrity,
            media: n.media,
            hrefLang: n.hrefLang,
            referrerPolicy: n.referrerPolicy
          }, tn.set(e, c)), wS(
            o,
            e,
            c,
            p.state
          ))), t && s === null)
            throw Error(l(528, ""));
          return p;
        }
        if (t && s !== null)
          throw Error(l(529, ""));
        return null;
      case "script":
        return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = cs(n), t = ki(
          o
        ).hoistableScripts, s = t.get(n), s || (s = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, t.set(n, s)), s) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(l(444, e));
    }
  }
  function os(e) {
    return 'href="' + Kt(e) + '"';
  }
  function xl(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function Wg(e) {
    return K({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function wS(e, t, n, s) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[sr] !== !0) {
        s.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[sr] = !0, t.onload = t.onerror = cm.bind(null, t), vt(t, "link", n), st(t), e.head.appendChild(t);
    s.preload = t, t.addEventListener("load", function() {
      return s.loading |= 1;
    }), t.addEventListener("error", function() {
      return s.loading |= 2;
    });
  }
  function cs(e) {
    return '[src="' + Kt(e) + '"]';
  }
  function bl(e) {
    return "script[async]" + e;
  }
  function Ig(e, t, n) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var s = e.querySelector(
            'style[data-href~="' + Kt(n.href) + '"]'
          );
          if (s)
            return t.instance = s, st(s), s;
          var o = K({}, n, {
            "data-href": n.href,
            "data-precedence": n.precedence,
            href: null,
            precedence: null
          });
          return s = (e.ownerDocument || e).createElement(
            "style"
          ), st(s), vt(s, "style", o), vo(s, n.precedence, e), t.instance = s;
        case "stylesheet":
          o = os(n.href);
          var c = e.querySelector(
            xl(o)
          );
          if (c)
            return t.state.loading |= 4, t.instance = c, st(c), c;
          s = Wg(n), (o = tn.get(o)) && Lf(s, o), c = (e.ownerDocument || e).createElement("link"), st(c);
          var p = c;
          return p._p = new Promise(function(b, S) {
            p.onload = b, p.onerror = S;
          }), vt(c, "link", s), t.state.loading |= 4, vo(c, n.precedence, e), t.instance = c;
        case "script":
          return c = cs(n.src), (o = e.querySelector(
            bl(c)
          )) ? (t.instance = o, st(o), o) : (s = n, (o = tn.get(c)) && (s = K({}, n), Bf(s, o)), e = e.ownerDocument || e, o = e.createElement("script"), st(o), vt(o, "link", s), e.head.appendChild(o), t.instance = o);
        case "void":
          return null;
        default:
          throw Error(l(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (s = t.instance, t.state.loading |= 4, vo(s, n.precedence, e));
    return t.instance;
  }
  function vo(e, t, n) {
    for (var s = n.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), o = s.length ? s[s.length - 1] : null, c = o, p = 0; p < s.length; p++) {
      var b = s[p];
      if (b.dataset.precedence === t) c = b;
      else if (c !== o) break;
    }
    c ? c.parentNode.insertBefore(e, c.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
  }
  function Lf(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function Bf(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var yo = null;
  function ev(e, t, n) {
    if (yo === null) {
      var s = /* @__PURE__ */ new Map(), o = yo = /* @__PURE__ */ new Map();
      o.set(n, s);
    } else
      o = yo, s = o.get(n), s || (s = /* @__PURE__ */ new Map(), o.set(n, s));
    if (s.has(e)) return s;
    for (s.set(e, null), n = n.getElementsByTagName(e), o = 0; o < n.length; o++) {
      var c = n[o];
      if (!(c[Ds] || c[dt] || e === "link" && c.getAttribute("rel") === "stylesheet") && c.namespaceURI !== "http://www.w3.org/2000/svg") {
        var p = c.getAttribute(t) || "";
        p = e + p;
        var b = s.get(p);
        b ? b.push(c) : s.set(p, [c]);
      }
    }
    return s;
  }
  function Hf(e, t, n) {
    e = e.ownerDocument || e, e.head.insertBefore(
      n,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function SS(e, t, n) {
    if (n === 1 || t.itemProp != null) return !1;
    switch (e) {
      case "meta":
      case "title":
        return !0;
      case "style":
        if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "")
          break;
        return !0;
      case "link":
        if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError)
          break;
        return t.rel === "stylesheet" ? (e = t.disabled, typeof t.precedence == "string" && e == null) : !0;
      case "script":
        if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string")
          return !0;
    }
    return !1;
  }
  function tv(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function nv(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function av(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function iv(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += av(t), e.suspenseyImages.push(t)), e = NS.bind(e), t.decode().then(e, e));
  }
  function TS(e, t, n, s) {
    if (n.type === "stylesheet" && (typeof s.media != "string" || matchMedia(s.media).matches !== !1) && (n.state.loading & 4) === 0) {
      if (n.instance === null) {
        var o = os(s.href), c = t.querySelector(
          xl(o)
        );
        if (c) {
          t = c._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = wl.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = c, st(c);
          return;
        }
        c = t.ownerDocument || t, s = Wg(s), (o = tn.get(o)) && Lf(s, o), c = c.createElement("link"), st(c);
        var p = c;
        p._p = new Promise(function(b, S) {
          p.onload = b, p.onerror = S;
        }), vt(c, "link", s), n.instance = c;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && (n.state.loading & 3) === 0 && (e.count++, n = wl.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
    }
  }
  var xo = 0;
  function jS(e, t) {
    return e.stylesheets && e.count === 0 && wo(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
      var s = setTimeout(function() {
        if (e.stylesheets && wo(e, e.stylesheets), e.unsuspend) {
          var c = e.unsuspend;
          e.unsuspend = null, c();
        }
      }, 6e4 + t);
      0 < e.imgBytes && xo === 0 && (xo = 62500 * Y2());
      var o = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && wo(e, e.stylesheets), e.unsuspend)) {
            var c = e.unsuspend;
            e.unsuspend = null, c();
          }
        },
        (e.imgBytes > xo ? 50 : 800) + t
      );
      return e.unsuspend = n, function() {
        e.unsuspend = null, clearTimeout(s), clearTimeout(o);
      };
    } : null;
  }
  function sv(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) wo(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function wl() {
    this.count--, sv(this);
  }
  function NS() {
    this.imgCount--, sv(this);
  }
  var bo = null;
  function wo(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, bo = /* @__PURE__ */ new Map(), t.forEach(kS, e), bo = null, wl.call(e));
  }
  function kS(e, t) {
    if (!(t.state.loading & 4)) {
      var n = bo.get(e);
      if (n) var s = n.get(null);
      else {
        n = /* @__PURE__ */ new Map(), bo.set(e, n);
        for (var o = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), c = 0; c < o.length; c++) {
          var p = o[c];
          (p.nodeName === "LINK" || p.getAttribute("media") !== "not all") && (n.set(p.dataset.precedence, p), s = p);
        }
        s && n.set(null, s);
      }
      o = t.instance, p = o.getAttribute("data-precedence"), c = n.get(p) || s, c === s && n.set(null, o), n.set(p, o), this.count++, s = wl.bind(this), o.addEventListener("load", s), o.addEventListener("error", s), c ? c.parentNode.insertBefore(o, c.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(o, e.firstChild)), t.state.loading |= 4;
    }
  }
  var us = {
    $$typeof: Ae,
    Provider: null,
    Consumer: null,
    _currentValue: Yn,
    _currentValue2: Yn,
    _threadCount: 0
  };
  function AS(e, t, n, s, o, c, p, b, S) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = xc(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = xc(0), this.hiddenUpdates = xc(null), this.identifierPrefix = s, this.onUncaughtError = o, this.onCaughtError = c, this.onRecoverableError = p, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = S, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function lv(e, t, n, s, o, c, p, b, S, M, D, B) {
    return e = new AS(
      e,
      t,
      n,
      p,
      S,
      M,
      D,
      B,
      b
    ), t = 1, c === !0 && (t |= 24), c = Et(3, null, null, t), e.current = c, c.stateNode = e, t = eu(), t.refCount++, e.pooledCache = t, t.refCount++, c.memoizedState = {
      element: s,
      isDehydrated: n,
      cache: t
    }, iu(c), e;
  }
  function rv(e) {
    return e ? (e = Vi, e) : Vi;
  }
  function ov(e, t, n, s, o, c) {
    o = rv(o), s.context === null ? s.context = o : s.pendingContext = o, s = xa(t), s.payload = { element: n }, c = c === void 0 ? null : c, c !== null && (s.callback = c), n = ba(e, s, t), n !== null && (zt(n, e, t), Ws(n, e, t));
  }
  function cv(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var n = e.retryLane;
      e.retryLane = n !== 0 && n < t ? n : t;
    }
  }
  function qf(e, t) {
    cv(e, t), (e = e.alternate) && cv(e, t);
  }
  function uv(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = Qa(e, 67108864);
      t !== null && zt(t, e, 67108864), qf(e, 67108864);
    }
  }
  function fv(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = Gt();
      t = bc(t);
      var n = Qa(e, t);
      n !== null && zt(n, e, t), qf(e, t);
    }
  }
  var fs = !0;
  function ES(e, t, n, s) {
    var o = ne.T;
    ne.T = null;
    var c = fe.p;
    try {
      fe.p = 2, Yf(e, t, n, s);
    } finally {
      fe.p = c, ne.T = o;
    }
  }
  function _S(e, t, n, s) {
    var o = ne.T;
    ne.T = null;
    var c = fe.p;
    try {
      fe.p = 8, Yf(e, t, n, s);
    } finally {
      fe.p = c, ne.T = o;
    }
  }
  function Yf(e, t, n, s) {
    if (fs) {
      var o = Gf(s);
      if (o === null)
        Tf(
          e,
          t,
          s,
          So,
          n
        ), hv(e, s);
      else if (CS(
        o,
        e,
        t,
        n,
        s
      ))
        s.stopPropagation();
      else if (hv(e, s), t & 4 && -1 < MS.indexOf(e)) {
        for (; o !== null; ) {
          var c = Ni(o);
          if (c !== null)
            switch (c.tag) {
              case 3:
                if (c = c.stateNode, c.current.memoizedState.isDehydrated) {
                  var p = Ga(c.pendingLanes);
                  if (p !== 0) {
                    var b = c;
                    for (b.pendingLanes |= 2, b.entangledLanes |= 2; p; ) {
                      var S = 1 << 31 - Vt(p);
                      b.entanglements[1] |= S, p &= ~S;
                    }
                    Dn(c), (ze & 6) === 0 && (lo = Rt() + 500, ml(0));
                  }
                }
                break;
              case 31:
              case 13:
                b = Qa(c, 2), b !== null && zt(b, c, 2), co(), qf(c, 2);
            }
          if (c = Gf(s), c === null && Tf(
            e,
            t,
            s,
            So,
            n
          ), c === o) break;
          o = c;
        }
        o !== null && s.stopPropagation();
      } else
        Tf(
          e,
          t,
          s,
          null,
          n
        );
    }
  }
  function Gf(e) {
    return e = Ac(e), Xf(e);
  }
  var So = null;
  function Xf(e) {
    if (So = null, e = Xa(e), e !== null) {
      var t = d(e);
      if (t === null) e = null;
      else {
        var n = t.tag;
        if (n === 13) {
          if (e = h(t), e !== null) return e;
          e = null;
        } else if (n === 31) {
          if (e = m(t), e !== null) return e;
          e = null;
        } else if (n === 3) {
          if (t.stateNode.current.memoizedState.isDehydrated)
            return t.tag === 3 ? t.stateNode.containerInfo : null;
          e = null;
        } else t !== e && (e = null);
      }
    }
    return So = e, null;
  }
  function dv(e) {
    switch (e) {
      case "beforetoggle":
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "seeked":
      case "submit":
      case "toggle":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "fullscreenerror":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 2;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "resize":
      case "scroll":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 8;
      case "message":
        switch (Yb()) {
          case Fh:
            return 2;
          case Wh:
            return 8;
          case er:
          case Gb:
            return 32;
          case Ih:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var $f = !1, za = null, Oa = null, Ra = null, Sl = /* @__PURE__ */ new Map(), Tl = /* @__PURE__ */ new Map(), Da = [], MS = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function hv(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        za = null;
        break;
      case "dragenter":
      case "dragleave":
        Oa = null;
        break;
      case "mouseover":
      case "mouseout":
        Ra = null;
        break;
      case "pointerover":
      case "pointerout":
        Sl.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Tl.delete(t.pointerId);
    }
  }
  function jl(e, t, n, s, o, c) {
    return e === null || e.nativeEvent !== c ? (e = {
      blockedOn: t,
      domEventName: n,
      eventSystemFlags: s,
      nativeEvent: c,
      targetContainers: [o]
    }, t !== null && (t = Ni(t), t !== null && uv(t)), e) : (e.eventSystemFlags |= s, t = e.targetContainers, o !== null && t.indexOf(o) === -1 && t.push(o), e);
  }
  function CS(e, t, n, s, o) {
    switch (t) {
      case "focusin":
        return za = jl(
          za,
          e,
          t,
          n,
          s,
          o
        ), !0;
      case "dragenter":
        return Oa = jl(
          Oa,
          e,
          t,
          n,
          s,
          o
        ), !0;
      case "mouseover":
        return Ra = jl(
          Ra,
          e,
          t,
          n,
          s,
          o
        ), !0;
      case "pointerover":
        var c = o.pointerId;
        return Sl.set(
          c,
          jl(
            Sl.get(c) || null,
            e,
            t,
            n,
            s,
            o
          )
        ), !0;
      case "gotpointercapture":
        return c = o.pointerId, Tl.set(
          c,
          jl(
            Tl.get(c) || null,
            e,
            t,
            n,
            s,
            o
          )
        ), !0;
    }
    return !1;
  }
  function mv(e) {
    var t = Xa(e.target);
    if (t !== null) {
      var n = d(t);
      if (n !== null) {
        if (t = n.tag, t === 13) {
          if (t = h(n), t !== null) {
            e.blockedOn = t, lm(e.priority, function() {
              fv(n);
            });
            return;
          }
        } else if (t === 31) {
          if (t = m(n), t !== null) {
            e.blockedOn = t, lm(e.priority, function() {
              fv(n);
            });
            return;
          }
        } else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
          e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
          return;
        }
      }
    }
    e.blockedOn = null;
  }
  function To(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var n = Gf(e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var s = new n.constructor(
          n.type,
          n
        );
        kc = s, n.target.dispatchEvent(s), kc = null;
      } else
        return t = Ni(n), t !== null && uv(t), e.blockedOn = n, !1;
      t.shift();
    }
    return !0;
  }
  function pv(e, t, n) {
    To(e) && n.delete(t);
  }
  function zS() {
    $f = !1, za !== null && To(za) && (za = null), Oa !== null && To(Oa) && (Oa = null), Ra !== null && To(Ra) && (Ra = null), Sl.forEach(pv), Tl.forEach(pv);
  }
  function jo(e, t) {
    e.blockedOn === t && (e.blockedOn = null, $f || ($f = !0, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      zS
    )));
  }
  var No = null;
  function gv(e) {
    No !== e && (No = e, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      function() {
        No === e && (No = null);
        for (var t = 0; t < e.length; t += 3) {
          var n = e[t], s = e[t + 1], o = e[t + 2];
          if (typeof s != "function") {
            if (Xf(s || n) === null)
              continue;
            break;
          }
          var c = Ni(n);
          c !== null && (e.splice(t, 3), t -= 3, Nu(
            c,
            {
              pending: !0,
              data: o,
              method: n.method,
              action: s
            },
            s,
            o
          ));
        }
      }
    ));
  }
  function ds(e) {
    function t(S) {
      return jo(S, e);
    }
    za !== null && jo(za, e), Oa !== null && jo(Oa, e), Ra !== null && jo(Ra, e), Sl.forEach(t), Tl.forEach(t);
    for (var n = 0; n < Da.length; n++) {
      var s = Da[n];
      s.blockedOn === e && (s.blockedOn = null);
    }
    for (; 0 < Da.length && (n = Da[0], n.blockedOn === null); )
      mv(n), n.blockedOn === null && Da.shift();
    if (n = (e.ownerDocument || e).$$reactFormReplay, n != null)
      for (s = 0; s < n.length; s += 3) {
        var o = n[s], c = n[s + 1], p = o[At] || null;
        if (typeof c == "function")
          p || gv(n);
        else if (p) {
          var b = null;
          if (c && c.hasAttribute("formAction")) {
            if (o = c, p = c[At] || null)
              b = p.formAction;
            else if (Xf(o) !== null) continue;
          } else b = p.action;
          typeof b == "function" ? n[s + 1] = b : (n.splice(s, 3), s -= 3), gv(n);
        }
      }
  }
  function vv() {
    function e(c) {
      c.canIntercept && c.info === "react-transition" && c.intercept({
        handler: function() {
          return new Promise(function(p) {
            return o = p;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function t() {
      o !== null && (o(), o = null), s || setTimeout(n, 20);
    }
    function n() {
      if (!s && !navigation.transition) {
        var c = navigation.currentEntry;
        c && c.url != null && navigation.navigate(c.url, {
          state: c.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var s = !1, o = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
        s = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), o !== null && (o(), o = null);
      };
    }
  }
  function Zf(e) {
    this._internalRoot = e;
  }
  ko.prototype.render = Zf.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(l(409));
    var n = t.current, s = Gt();
    ov(n, s, e, t, null, null);
  }, ko.prototype.unmount = Zf.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      ov(e.current, 2, null, e, null, null), co(), t[ji] = null;
    }
  };
  function ko(e) {
    this._internalRoot = e;
  }
  ko.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = sm();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < Da.length && t !== 0 && t < Da[n].priority; n++) ;
      Da.splice(n, 0, e), n === 0 && mv(e);
    }
  };
  var yv = i.version;
  if (yv !== "19.3.1")
    throw Error(
      l(
        527,
        yv,
        "19.3.1"
      )
    );
  fe.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(l(188)) : (e = Object.keys(e).join(","), Error(l(268, e)));
    return e = x(t), e = e !== null ? v(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var OS = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: ne,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Ao = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Ao.isDisabled && Ao.supportsFiber)
      try {
        zs = Ao.inject(
          OS
        ), Dt = Ao;
      } catch {
      }
  }
  return kl.createRoot = function(e, t) {
    if (!f(e)) throw Error(l(299));
    var n = !1, s = "", o = r0, c = o0, p = c0;
    return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (s = t.identifierPrefix), t.onUncaughtError !== void 0 && (o = t.onUncaughtError), t.onCaughtError !== void 0 && (c = t.onCaughtError), t.onRecoverableError !== void 0 && (p = t.onRecoverableError)), t = lv(
      e,
      1,
      !1,
      null,
      null,
      n,
      s,
      null,
      o,
      c,
      p,
      vv
    ), e[ji] = t.current, Sf(e), new Zf(t);
  }, kl.hydrateRoot = function(e, t, n) {
    if (!f(e)) throw Error(l(299));
    var s = !1, o = "", c = r0, p = o0, b = c0, S = null;
    return n != null && (n.unstable_strictMode === !0 && (s = !0), n.identifierPrefix !== void 0 && (o = n.identifierPrefix), n.onUncaughtError !== void 0 && (c = n.onUncaughtError), n.onCaughtError !== void 0 && (p = n.onCaughtError), n.onRecoverableError !== void 0 && (b = n.onRecoverableError), n.formState !== void 0 && (S = n.formState)), t = lv(
      e,
      1,
      !0,
      t,
      n ?? null,
      s,
      o,
      S,
      c,
      p,
      b,
      vv
    ), t.context = rv(null), n = t.current, s = Gt(), s = bc(s), o = xa(s), o.callback = null, ba(n, o, s), n = s, t.current.lanes = n, Rs(t, n), Dn(t), e[ji] = t.current, Sf(e), new ko(t);
  }, kl.version = "19.3.1", kl;
}
var Ev;
function GS() {
  if (Ev) return Pf.exports;
  Ev = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (i) {
        console.error(i);
      }
  }
  return a(), Pf.exports = YS(), Pf.exports;
}
var XS = GS();
const $S = '@import"https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,400;0,600;0,700;0,800;0,900&display=swap";@layer properties{@supports (((-webkit-hyphens:none)) and (not (margin-trim:block))) or ((-moz-orient:inline) and (not (color:rgb(from red r g b)))){*,:before,:after,::backdrop{--tw-rotate-x:initial;--tw-rotate-y:initial;--tw-rotate-z:initial;--tw-skew-x:initial;--tw-skew-y:initial;--tw-space-y-reverse:0;--tw-leading:initial;--tw-font-weight:initial;--tw-tracking:initial;--tw-ordinal:initial;--tw-slashed-zero:initial;--tw-numeric-figure:initial;--tw-numeric-spacing:initial;--tw-numeric-fraction:initial;--tw-shadow:0 0 #0000;--tw-shadow-color:initial;--tw-shadow-alpha:100%;--tw-inset-shadow:0 0 #0000;--tw-inset-shadow-color:initial;--tw-inset-shadow-alpha:100%;--tw-ring-color:initial;--tw-ring-shadow:0 0 #0000;--tw-inset-ring-color:initial;--tw-inset-ring-shadow:0 0 #0000;--tw-ring-inset:initial;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-offset-shadow:0 0 #0000;--tw-blur:initial;--tw-brightness:initial;--tw-contrast:initial;--tw-grayscale:initial;--tw-hue-rotate:initial;--tw-invert:initial;--tw-opacity:initial;--tw-saturate:initial;--tw-sepia:initial;--tw-drop-shadow:initial;--tw-drop-shadow-color:initial;--tw-drop-shadow-alpha:100%;--tw-drop-shadow-size:initial;--tw-backdrop-blur:initial;--tw-backdrop-brightness:initial;--tw-backdrop-contrast:initial;--tw-backdrop-grayscale:initial;--tw-backdrop-hue-rotate:initial;--tw-backdrop-invert:initial;--tw-backdrop-opacity:initial;--tw-backdrop-saturate:initial;--tw-backdrop-sepia:initial;--tw-duration:initial;--tw-ease:initial}}}@layer theme{:root,:host{--font-mono:ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;--spacing:.25rem;--container-md:28rem;--container-2xl:42rem;--container-3xl:48rem;--font-weight-semibold:600;--font-weight-bold:700;--font-weight-extrabold:800;--tracking-wider:.05em;--leading-tight:1.25;--leading-snug:1.375;--leading-relaxed:1.625;--ease-in:cubic-bezier(.4, 0, 1, 1);--ease-out:cubic-bezier(0, 0, .2, 1);--ease-in-out:cubic-bezier(.4, 0, .2, 1);--blur-xl:24px;--default-transition-duration:.15s;--default-transition-timing-function:cubic-bezier(.4, 0, .2, 1);--radius-bento:26px;--radius-bento-lg:28px;--radius-tile:18px;--radius-track:999px;--shadow-inset:var(--shadow-inset);--shadow-inset-sm:var(--shadow-inset-sm);--shadow-press:var(--shadow-press)}}@layer base{.wp-app,.wp-app *,.wp-app :before,.wp-app :after{box-sizing:border-box;border-style:solid;border-width:0;border-color:var(--hairline)}.wp-app{box-sizing:border-box;-webkit-font-smoothing:antialiased;width:100%;min-width:0;max-width:100%;margin:0;line-height:1.45;display:block}.wp-root{box-sizing:border-box;background:radial-gradient(1200px 700px at 12% -8%,var(--bg-grad-a),transparent 60%),radial-gradient(1100px 800px at 92% 4%,var(--bg-grad-b),transparent 55%),var(--bg);width:100%;min-width:0;max-width:100%;min-height:100%;color:var(--ink);font-family:var(--font-display);border-radius:var(--radius-bento-lg);transition:background .42s var(--ease-out-soft),color .32s var(--ease-out-soft);font-weight:600;display:block}.wp-root h1,.wp-root h2,.wp-root h3,.wp-root h4{font-size:inherit;letter-spacing:-.022em;font-weight:800}.wp-root .num,.wp-root .tnum{font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1,"lnum" 1}.wp-root button,.wp-root input,.wp-root select,.wp-root textarea{font:inherit;color:inherit;background:0 0}.wp-root button{cursor:pointer}.wp-root :focus-visible{outline:2px solid var(--c-live)}@supports (color:color-mix(in lab,red,red)){.wp-root :focus-visible{outline:2px solid color-mix(in oklab,var(--c-live) 70%,transparent)}}.wp-root :focus-visible{outline-offset:2px}.wp-root ::selection{background:var(--c-live)}@supports (color:color-mix(in lab,red,red)){.wp-root ::selection{background:color-mix(in oklab,var(--c-live) 38%,transparent)}}.wp-root ::-webkit-scrollbar{width:10px;height:10px}.wp-root ::-webkit-scrollbar-track{background:0 0}.wp-root ::-webkit-scrollbar-thumb{background:var(--surface-hi);border-radius:999px}}@layer components{.neu{background:var(--surface);-webkit-backdrop-filter:blur(14px)saturate(1.12);border:1px solid var(--hairline);border-top-color:var(--hairline-strong);border-radius:var(--radius-bento);box-shadow:var(--shadow-raised);transition:box-shadow .36s var(--ease-out-soft),border-color .36s var(--ease-out-soft),background .36s var(--ease-out-soft)}.neu-tile{background:var(--surface-hi);border:1px solid var(--hairline);border-radius:var(--radius-tile);box-shadow:var(--shadow-raised-sm);transition:box-shadow .24s var(--ease-out-soft),border-color .24s var(--ease-out-soft)}.neu-inset{background:var(--well);border:1px solid var(--hairline);border-radius:var(--radius-tile);box-shadow:var(--shadow-inset)}.neu-track{background:var(--track);border:1px solid var(--hairline);border-radius:var(--radius-track);overflow:hidden}.neu-press{background:var(--surface-lo);border:1px solid var(--hairline);border-radius:var(--radius-track)}.neu-btn{background:var(--surface-hi);border:1px solid var(--hairline);border-radius:var(--radius-track);box-shadow:var(--shadow-press);transition:box-shadow .18s var(--ease-out-soft),transform .18s var(--ease-out-soft),border-color .18s var(--ease-out-soft),color .18s linear;font-weight:700}.neu-btn:hover:not(:disabled){border-color:var(--hairline-strong);box-shadow:var(--shadow-raised-sm);transform:translateY(-1px)}.neu-btn:active:not(:disabled){box-shadow:var(--shadow-inset-sm);transform:translateY(0)}.neu-btn:disabled{opacity:.45;cursor:not-allowed}.neu-field{background:var(--well);border:1px solid var(--hairline);border-radius:var(--radius-tile);box-shadow:var(--shadow-inset-sm);color:var(--ink);width:100%;transition:border-color .18s var(--ease-out-soft),box-shadow .18s var(--ease-out-soft);padding:.6rem .85rem;font-weight:700}.neu-field:focus{border-color:var(--c-live);outline:none}@supports (color:color-mix(in lab,red,red)){.neu-field:focus{border-color:color-mix(in oklab,var(--c-live) 60%,var(--hairline))}}.neu-field:focus{box-shadow:var(--shadow-inset-sm),0 0 0 2px var(--c-live)}@supports (color:color-mix(in lab,red,red)){.neu-field:focus{box-shadow:var(--shadow-inset-sm),0 0 0 2px color-mix(in oklab,var(--c-live) 30%,transparent)}}.neu-field::placeholder{color:var(--ink-3);font-weight:600}.card-title{font-family:var(--font-display);letter-spacing:-.012em;color:var(--ink);font-variant-numeric:tabular-nums;font-size:.94rem;font-weight:800;line-height:1.15}.kicker{letter-spacing:-.005em;color:var(--ink-3);font-variant-numeric:tabular-nums;font-size:.72rem;font-weight:700;line-height:1.4}.label{letter-spacing:.11em;text-transform:uppercase;color:var(--ink-3);font-size:.62rem;font-weight:700}.kpi{letter-spacing:-.028em;font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1,"lnum" 1;font-weight:800;line-height:1.05}.wp-bento-wrap{box-sizing:border-box;container-query-type:inline;width:100%;min-width:0;max-width:100%;display:block;container-type:inline-size}.wp-bento{box-sizing:border-box;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));align-items:start;gap:1.1rem;width:100%;min-width:0;max-width:100%;display:grid}.wp-card{box-sizing:border-box;container-query-type:inline-size;width:100%;min-width:0;max-width:100%;display:block;container-type:inline-size}.wp-col{box-sizing:border-box;grid-template-columns:1fr;align-items:start;gap:1rem;width:100%;min-width:0;max-width:100%;display:grid}@container (min-width:520px){.wp-col--2{grid-template-columns:repeat(2,1fr)}.wp-col .wp-span-2{grid-column:span 2}}@container (min-width:640px){.wp-col--3{grid-template-columns:repeat(3,1fr)}}@container (min-width:760px){.wp-col--4{grid-template-columns:repeat(4,1fr)}}@container (min-width:900px){.wp-col--3wide{grid-template-columns:repeat(3,1fr)}}.wp-col--2to3{grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))}@container (min-width:520px){.wp-col--2to4{grid-template-columns:repeat(2,1fr)}}@container (min-width:760px){.wp-col--2to4{grid-template-columns:repeat(4,1fr)}}@container (max-width:520px){.wp-hide-narrow{display:none}.wp-card{--wp-kpi-size:1.1rem;--wp-gauge-size:96px}}@supports (container-type:inline){@container (min-width:768px){.wp-bento{gap:1.25rem}}@container (min-width:1024px){.wp-bento{grid-template-columns:repeat(12,1fr);gap:1.25rem}.wp-span-4{grid-column:span 4}.wp-span-5{grid-column:span 5}.wp-span-6{grid-column:span 6}.wp-span-7{grid-column:span 7}.wp-span-8{grid-column:span 8}.wp-span-12{grid-column:span 12}}@container (min-width:1440px){.wp-bento{gap:1.5rem}}}@supports not (container-type:inline-size){@media(min-width:768px){.wp-bento{gap:1.25rem}.wp-col--2{grid-template-columns:repeat(2,1fr)}.wp-col .wp-span-2{grid-column:span 2}}@media(min-width:1024px){.wp-bento{grid-template-columns:repeat(12,1fr);gap:1.25rem}.wp-span-4{grid-column:span 4}.wp-span-5{grid-column:span 5}.wp-span-6{grid-column:span 6}.wp-span-7{grid-column:span 7}.wp-span-8{grid-column:span 8}.wp-span-12{grid-column:span 12}}@media(min-width:1280px){.wp-col--3{grid-template-columns:repeat(3,1fr)}}@media(min-width:1500px){.wp-col--4{grid-template-columns:repeat(4,1fr)}}@media(min-width:1200px){.wp-col--3wide{grid-template-columns:repeat(3,1fr)}}@media(min-width:1500px){.wp-col--2to4{grid-template-columns:repeat(4,1fr)}}@media(max-width:767px){.wp-hide-narrow{display:none}.wp-card{--wp-kpi-size:1.1rem;--wp-gauge-size:96px}}}.wp-rule{border-top:1px solid var(--hairline)}@keyframes wp-rise{0%{opacity:0;transform:translateY(28px)scale(.972)}to{opacity:1;transform:translate(0)scale(1)}}@supports (animation-timeline:view()){.wp-rise--scroll,.scroll-rise--scroll{animation:wp-rise .68s var(--ease-out-soft) both;animation-timeline:view();animation-range:entry 0% cover var(--wp-rise-to,34%);animation-fill-mode:both}}.wp-rise--mount,.scroll-rise--mount{animation:wp-rise .68s var(--ease-out-soft) forwards;animation-delay:var(--wp-rise-delay,0s)}@supports (animation-timeline:view()){.wp-rise.is-settled,.scroll-rise.is-settled{opacity:1;animation:none;transform:translate(0)scale(1)}}.wp-tab-group{border-radius:var(--radius-track);background:var(--well);box-shadow:var(--shadow-inset-sm);gap:.25rem;padding:.35rem;display:flex}.wp-tab{border-radius:var(--radius-track);letter-spacing:-.01em;color:var(--ink-2);font-variant-numeric:tabular-nums;transition:background .22s var(--ease-out-soft),color .22s var(--ease-out-soft),box-shadow .22s var(--ease-out-soft);align-items:center;gap:.45rem;padding:.55rem 1.1rem;font-size:.78rem;font-weight:700;line-height:1.2;display:inline-flex}.wp-tab:hover{color:var(--ink);background:var(--surface-hi)}@supports (color:color-mix(in lab,red,red)){.wp-tab:hover{background:color-mix(in oklab,var(--surface-hi) 70%,transparent)}}.wp-tab.is-active{color:var(--ink);background:var(--surface-hi);box-shadow:var(--shadow-raised-sm);font-weight:800}.wp-tab-badge{letter-spacing:.06em;text-transform:uppercase;font-variant-numeric:tabular-nums;color:var(--ink-3);font-size:.62rem;font-weight:700}.wp-tab-badge.is-warn{color:var(--c-warn)}.wp-tab-badge.is-crit{color:var(--c-crit)}@keyframes wp-spin{to{transform:rotate(360deg)}}.spin-slow{animation:3.5s linear infinite wp-spin}@keyframes wp-pulse{0%,to{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}}.live-dot{animation:1.6s ease-in-out infinite wp-pulse}@keyframes wp-sweep{0%{transform:translate(-110%)}to{transform:translate(320%)}}.sweep:after{content:"";background:linear-gradient(90deg,transparent,var(--c-live),transparent);position:absolute;inset:0}@supports (color:color-mix(in lab,red,red)){.sweep:after{background:linear-gradient(90deg,transparent,color-mix(in oklab,var(--c-live) 12%,transparent),transparent)}}.sweep:after{pointer-events:none;animation:2.6s ease-in-out infinite wp-sweep}@media(prefers-reduced-motion:reduce){.wp-root,.wp-root *,.wp-root :before,.wp-root :after{transition-duration:.001ms!important;animation-duration:.001ms!important;animation-iteration-count:1!important}}}@layer utilities{.\\@container{container-type:inline-size}.visible{visibility:visible}.absolute{position:absolute}.fixed{position:fixed}.relative{position:relative}.static{position:static}.sticky{position:sticky}.inset-0{inset:0}.inset-\\[10\\%\\]{inset:10%}.top-0{top:0}.right-0{right:0}.left-0{left:0}.z-40{z-index:40}.z-50{z-index:50}.col-span-2{grid-column:span 2/span 2}.col-span-12{grid-column:span 12/span 12}.container{width:100%}@media(min-width:40rem){.container{max-width:40rem}}@media(min-width:48rem){.container{max-width:48rem}}@media(min-width:64rem){.container{max-width:64rem}}@media(min-width:80rem){.container{max-width:80rem}}@media(min-width:96rem){.container{max-width:96rem}}.mx-5{margin-inline:calc(var(--spacing) * 5)}.mx-auto{margin-inline:auto}.mt-0{margin-top:0}.mt-0\\.5{margin-top:calc(var(--spacing) * .5)}.mt-1{margin-top:var(--spacing)}.mt-1\\.5{margin-top:calc(var(--spacing) * 1.5)}.mt-2{margin-top:calc(var(--spacing) * 2)}.mt-2\\.5{margin-top:calc(var(--spacing) * 2.5)}.mt-3{margin-top:calc(var(--spacing) * 3)}.mt-4{margin-top:calc(var(--spacing) * 4)}.mt-5{margin-top:calc(var(--spacing) * 5)}.mt-6{margin-top:calc(var(--spacing) * 6)}.mt-7{margin-top:calc(var(--spacing) * 7)}.mt-10{margin-top:calc(var(--spacing) * 10)}.mr-1{margin-right:var(--spacing)}.mb-1{margin-bottom:var(--spacing)}.mb-1\\.5{margin-bottom:calc(var(--spacing) * 1.5)}.mb-2{margin-bottom:calc(var(--spacing) * 2)}.mb-3{margin-bottom:calc(var(--spacing) * 3)}.mb-4{margin-bottom:calc(var(--spacing) * 4)}.mb-5{margin-bottom:calc(var(--spacing) * 5)}.mb-6{margin-bottom:calc(var(--spacing) * 6)}.ml-0{margin-left:0}.ml-0\\.5{margin-left:calc(var(--spacing) * .5)}.ml-1{margin-left:var(--spacing)}.ml-2{margin-left:calc(var(--spacing) * 2)}.ml-3{margin-left:calc(var(--spacing) * 3)}.ml-auto{margin-left:auto}.block{display:block}.contents{display:contents}.flex{display:flex}.grid{display:grid}.hidden{display:none}.inline{display:inline}.inline-block{display:inline-block}.inline-flex{display:inline-flex}.table{display:table}.h-1{height:var(--spacing)}.h-1\\.5{height:calc(var(--spacing) * 1.5)}.h-2{height:calc(var(--spacing) * 2)}.h-4{height:calc(var(--spacing) * 4)}.h-6{height:calc(var(--spacing) * 6)}.h-8{height:calc(var(--spacing) * 8)}.h-9{height:calc(var(--spacing) * 9)}.h-10{height:calc(var(--spacing) * 10)}.h-11{height:calc(var(--spacing) * 11)}.h-\\[26px\\]{height:26px}.h-full{height:100%}.min-h-full{min-height:100%}.w-1{width:var(--spacing)}.w-1\\.5{width:calc(var(--spacing) * 1.5)}.w-2{width:calc(var(--spacing) * 2)}.w-4{width:calc(var(--spacing) * 4)}.w-8{width:calc(var(--spacing) * 8)}.w-9{width:calc(var(--spacing) * 9)}.w-10{width:calc(var(--spacing) * 10)}.w-11{width:calc(var(--spacing) * 11)}.w-14{width:calc(var(--spacing) * 14)}.w-16{width:calc(var(--spacing) * 16)}.w-20{width:calc(var(--spacing) * 20)}.w-24{width:calc(var(--spacing) * 24)}.w-\\[92px\\]{width:92px}.w-full{width:100%}.max-w-2xl{max-width:var(--container-2xl)}.max-w-3xl{max-width:var(--container-3xl)}.max-w-\\[640px\\]{max-width:640px}.max-w-md{max-width:var(--container-md)}.min-w-0{min-width:0}.min-w-\\[16rem\\]{min-width:16rem}.flex-1{flex:1}.shrink-0{flex-shrink:0}.origin-left{transform-origin:0}.rotate-180{rotate:180deg}.transform{transform:var(--tw-rotate-x, ) var(--tw-rotate-y, ) var(--tw-rotate-z, ) var(--tw-skew-x, ) var(--tw-skew-y, )}.cursor-pointer{cursor:pointer}.resize{resize:both}.grid-cols-1{grid-template-columns:repeat(1,minmax(0,1fr))}.grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.grid-cols-12{grid-template-columns:repeat(12,minmax(0,1fr))}.grid-cols-\\[auto_minmax\\(0\\,1fr\\)\\]{grid-template-columns:auto minmax(0,1fr)}.grid-cols-\\[minmax\\(0\\,1fr\\)_auto\\]{grid-template-columns:minmax(0,1fr) auto}.flex-col{flex-direction:column}.flex-wrap{flex-wrap:wrap}.items-baseline{align-items:baseline}.items-center{align-items:center}.items-end{align-items:flex-end}.items-start{align-items:flex-start}.justify-between{justify-content:space-between}.justify-center{justify-content:center}.gap-1{gap:var(--spacing)}.gap-1\\.5{gap:calc(var(--spacing) * 1.5)}.gap-2{gap:calc(var(--spacing) * 2)}.gap-2\\.5{gap:calc(var(--spacing) * 2.5)}.gap-3{gap:calc(var(--spacing) * 3)}.gap-4{gap:calc(var(--spacing) * 4)}.gap-5{gap:calc(var(--spacing) * 5)}:where(.space-y-1>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(var(--spacing) * var(--tw-space-y-reverse));margin-block-end:calc(var(--spacing) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-1\\.5>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 1.5) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 1.5) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-2>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 2) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 2) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-2\\.5>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 2.5) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 2.5) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-3>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 3) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 3) * calc(1 - var(--tw-space-y-reverse)))}.truncate{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.overflow-auto{overflow:auto}.overflow-hidden{overflow:hidden}.overflow-x-auto{overflow-x:auto}.overflow-y-auto{overflow-y:auto}.rounded-\\[10px\\]{border-radius:10px}.rounded-\\[13px\\]{border-radius:13px}.rounded-\\[14px\\]{border-radius:14px}.rounded-\\[16px\\]{border-radius:16px}.rounded-\\[18px\\]{border-radius:18px}.rounded-full{border-radius:2147483647px}.rounded-tile{border-radius:var(--radius-tile)}.bg-transparent{background-color:#0000}.p-0{padding:0}.p-1{padding:var(--spacing)}.p-1\\.5{padding:calc(var(--spacing) * 1.5)}.p-2{padding:calc(var(--spacing) * 2)}.p-2\\.5{padding:calc(var(--spacing) * 2.5)}.p-3{padding:calc(var(--spacing) * 3)}.p-3\\.5{padding:calc(var(--spacing) * 3.5)}.p-4{padding:calc(var(--spacing) * 4)}.p-5{padding:calc(var(--spacing) * 5)}.p-6{padding:calc(var(--spacing) * 6)}.px-2{padding-inline:calc(var(--spacing) * 2)}.px-2\\.5{padding-inline:calc(var(--spacing) * 2.5)}.px-3{padding-inline:calc(var(--spacing) * 3)}.px-4{padding-inline:calc(var(--spacing) * 4)}.px-5{padding-inline:calc(var(--spacing) * 5)}.py-0{padding-block:0}.py-0\\.5{padding-block:calc(var(--spacing) * .5)}.py-1{padding-block:var(--spacing)}.py-1\\.5{padding-block:calc(var(--spacing) * 1.5)}.py-2{padding-block:calc(var(--spacing) * 2)}.py-2\\.5{padding-block:calc(var(--spacing) * 2.5)}.py-3{padding-block:calc(var(--spacing) * 3)}.py-4{padding-block:calc(var(--spacing) * 4)}.py-8{padding-block:calc(var(--spacing) * 8)}.pt-2{padding-top:calc(var(--spacing) * 2)}.pt-4{padding-top:calc(var(--spacing) * 4)}.pr-1{padding-right:var(--spacing)}.pb-4{padding-bottom:calc(var(--spacing) * 4)}.pb-6{padding-bottom:calc(var(--spacing) * 6)}.pb-8{padding-bottom:calc(var(--spacing) * 8)}.pb-24{padding-bottom:calc(var(--spacing) * 24)}.pl-1{padding-left:var(--spacing)}.text-center{text-align:center}.text-left{text-align:left}.text-right{text-align:right}.font-mono{font-family:var(--font-mono)}.text-\\[0\\.6rem\\]{font-size:.6rem}.text-\\[0\\.7rem\\]{font-size:.7rem}.text-\\[0\\.8rem\\]{font-size:.8rem}.text-\\[0\\.9rem\\]{font-size:.9rem}.text-\\[0\\.55rem\\]{font-size:.55rem}.text-\\[0\\.58rem\\]{font-size:.58rem}.text-\\[0\\.62rem\\]{font-size:.62rem}.text-\\[0\\.64rem\\]{font-size:.64rem}.text-\\[0\\.65rem\\]{font-size:.65rem}.text-\\[0\\.66rem\\]{font-size:.66rem}.text-\\[0\\.68rem\\]{font-size:.68rem}.text-\\[0\\.72rem\\]{font-size:.72rem}.text-\\[0\\.74rem\\]{font-size:.74rem}.text-\\[0\\.75rem\\]{font-size:.75rem}.text-\\[0\\.76rem\\]{font-size:.76rem}.text-\\[0\\.78rem\\]{font-size:.78rem}.text-\\[0\\.82rem\\]{font-size:.82rem}.text-\\[0\\.84rem\\]{font-size:.84rem}.text-\\[0\\.85rem\\]{font-size:.85rem}.text-\\[0\\.86rem\\]{font-size:.86rem}.text-\\[0\\.95rem\\]{font-size:.95rem}.text-\\[1\\.3rem\\]{font-size:1.3rem}.text-\\[1\\.4rem\\]{font-size:1.4rem}.text-\\[1\\.05rem\\]{font-size:1.05rem}.text-\\[1\\.15rem\\]{font-size:1.15rem}.text-\\[1\\.25rem\\]{font-size:1.25rem}.text-\\[1\\.55rem\\]{font-size:1.55rem}.text-\\[1rem\\]{font-size:1rem}.text-\\[2\\.15rem\\]{font-size:2.15rem}.leading-none{--tw-leading:1;line-height:1}.leading-relaxed{--tw-leading:var(--leading-relaxed);line-height:var(--leading-relaxed)}.leading-snug{--tw-leading:var(--leading-snug);line-height:var(--leading-snug)}.leading-tight{--tw-leading:var(--leading-tight);line-height:var(--leading-tight)}.font-bold{--tw-font-weight:var(--font-weight-bold);font-weight:var(--font-weight-bold)}.font-extrabold{--tw-font-weight:var(--font-weight-extrabold);font-weight:var(--font-weight-extrabold)}.font-semibold{--tw-font-weight:var(--font-weight-semibold);font-weight:var(--font-weight-semibold)}.tracking-\\[0\\.11em\\]{--tw-tracking:.11em;letter-spacing:.11em}.tracking-\\[0\\.14em\\]{--tw-tracking:.14em;letter-spacing:.14em}.tracking-wider{--tw-tracking:var(--tracking-wider);letter-spacing:var(--tracking-wider)}.break-words{overflow-wrap:break-word}.break-all{word-break:break-all}.whitespace-nowrap{white-space:nowrap}.whitespace-pre-wrap{white-space:pre-wrap}.lowercase{text-transform:lowercase}.normal-case{text-transform:none}.uppercase{text-transform:uppercase}.ordinal{--tw-ordinal:ordinal;font-variant-numeric:var(--tw-ordinal, ) var(--tw-slashed-zero, ) var(--tw-numeric-figure, ) var(--tw-numeric-spacing, ) var(--tw-numeric-fraction, )}.tabular-nums{--tw-numeric-spacing:tabular-nums;font-variant-numeric:var(--tw-ordinal, ) var(--tw-slashed-zero, ) var(--tw-numeric-figure, ) var(--tw-numeric-spacing, ) var(--tw-numeric-fraction, )}.line-through{text-decoration-line:line-through}.underline{text-decoration-line:underline}.accent-\\[var\\(--c-live\\)\\]{accent-color:var(--c-live)}.opacity-50{opacity:.5}.opacity-70{opacity:.7}.ring,.ring-1{--tw-ring-shadow:var(--tw-ring-inset, ) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.blur{--tw-blur:blur(8px);filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.drop-shadow{--tw-drop-shadow-size:drop-shadow(0 1px 2px var(--tw-drop-shadow-color,#0000001a)) drop-shadow(0 1px 1px var(--tw-drop-shadow-color,#0000000f));--tw-drop-shadow:drop-shadow(0 1px 2px #0000001a) drop-shadow(0 1px 1px #0000000f);filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.filter{filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.backdrop-blur-xl{--tw-backdrop-blur:blur(var(--blur-xl));-webkit-backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, );backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )}.transition{transition-property:color,background-color,border-color,outline-color,text-decoration-color,fill,stroke,--tw-gradient-from,--tw-gradient-via,--tw-gradient-to,opacity,box-shadow,transform,translate,scale,rotate,filter,-webkit-backdrop-filter,backdrop-filter,display,content-visibility,overlay,pointer-events;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-\\[height\\]{transition-property:height;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-all{transition-property:all;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-shadow{transition-property:box-shadow;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-transform{transition-property:transform,translate,scale,rotate;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.duration-300{--tw-duration:.3s;transition-duration:.3s}.duration-500{--tw-duration:.5s;transition-duration:.5s}.ease-in{--tw-ease:var(--ease-in);transition-timing-function:var(--ease-in)}.ease-in-out{--tw-ease:var(--ease-in-out);transition-timing-function:var(--ease-in-out)}.ease-out{--tw-ease:var(--ease-out);transition-timing-function:var(--ease-out)}.outline-none{--tw-outline-style:none;outline-style:none}.select-none{-webkit-user-select:none;user-select:none}@media(hover:hover){.hover\\:opacity-100:hover{opacity:1}}@media(min-width:40rem){.sm\\:col-span-2{grid-column:span 2/span 2}.sm\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.sm\\:p-8{padding:calc(var(--spacing) * 8)}.sm\\:text-\\[2\\.7rem\\]{font-size:2.7rem}}}.wp-root{--font-display:"Nunito", ui-rounded, "Segoe UI", "Helvetica Neue", sans-serif;--font-mono:ui-monospace, "SF Mono", "Menlo", "Cascadia Code", monospace;--radius-bento:22px;--radius-bento-lg:26px;--radius-tile:14px;--radius-track:999px;--ease-out-soft:cubic-bezier(.22, 1, .36, 1);--c-live:#22d3ee;--c-ok:#34d399;--c-warn:#fbbf24;--c-crit:#fb7185;--c-idle:#94a3b8}.wp-root[data-theme=dark]{color-scheme:dark;--bg:#0d0f12;--bg-grad-a:#121418;--bg-grad-b:#0a0c0f;--surface:#ffffff0d;--surface-hi:#ffffff14;--surface-lo:#ffffff05;--well:#00000047;--track:#ffffff14;--ink:#f5f6f8;--ink-2:#b6b9c2;--ink-3:#828a96;--hairline:#ffffff1a;--hairline-strong:#ffffff2e;--shadow-raised:0 24px 48px -18px #0000006b, 0 1px 1px 0 #ffffff05;--shadow-raised-sm:0 12px 26px -12px #0000005c, 0 1px 1px 0 #ffffff05;--shadow-inset:inset 0 1px 1px 0 #0000004d, inset 0 0 0 1px #ffffff0f;--shadow-inset-sm:inset 0 1px 1px 0 #00000040;--shadow-press:0 0 0 1px #ffffff14, 0 6px 16px -8px #00000057}.wp-root[data-theme=light]{color-scheme:light;--bg:#f4f5f7;--bg-grad-a:#f7f8fa;--bg-grad-b:#eef0f3;--surface:#ffffffc7;--surface-hi:#ffffffeb;--surface-lo:#ffffff94;--well:#0000000d;--track:#0000000f;--ink:#111214;--ink-2:#4a4d54;--ink-3:#7a7e86;--hairline:#12161d14;--hairline-strong:#12161d29;--shadow-raised:0 20px 40px -16px #00000029, 0 1px 1px 0 #0000000a;--shadow-raised-sm:0 10px 22px -10px #0000001f, 0 1px 1px 0 #00000008;--shadow-inset:inset 0 1px 1px 0 #0000000f, inset 0 0 0 1px #0000000f;--shadow-inset-sm:inset 0 1px 1px 0 #0000000d;--shadow-press:0 0 0 1px #00000014, 0 6px 14px -8px #0000001f}.ink-live{color:var(--c-live)}.ink-ok{color:var(--c-ok)}.ink-warn{color:var(--c-warn)}.ink-crit{color:var(--c-crit)}.ink-idle{color:var(--c-idle)}.ink-1{color:var(--ink)}.ink-2{color:var(--ink-2)}.ink-3{color:var(--ink-3)}.wp-pill{border-radius:var(--radius-track);border:1px solid var(--hairline);letter-spacing:.09em;text-transform:uppercase;font-variant-numeric:tabular-nums;text-overflow:ellipsis;white-space:nowrap;align-items:center;gap:.45rem;min-width:0;padding:.32rem .72rem;font-size:.62rem;font-weight:700;line-height:1.2;display:inline-flex;overflow:hidden}.wp-header{z-index:40;border-bottom:1px solid var(--hairline);transition:background .3s var(--ease-out-soft),border-color .3s var(--ease-out-soft);position:sticky;top:0}.wp-header.is-scrolled{background:var(--bg)}@supports (color:color-mix(in lab,red,red)){.wp-header.is-scrolled{background:color-mix(in oklab,var(--bg) 88%,transparent)}}.wp-header.is-scrolled{-webkit-backdrop-filter:blur(18px)saturate(1.15)}.wp-wordmark{letter-spacing:-.018em;color:var(--ink);font-size:1.05rem;font-weight:800;line-height:1.1}.wp-hero-title{letter-spacing:-.032em;color:var(--ink);font-variant-numeric:tabular-nums;font-weight:800;line-height:1.06}.wp-stream-rail{font-variant-numeric:tabular-nums;align-items:center;gap:.5rem;display:inline-flex}.wp-window-chip{font-variant-numeric:tabular-nums}.wp-window-chip.is-active{border-color:var(--c-live)}@supports (color:color-mix(in lab,red,red)){.wp-window-chip.is-active{border-color:color-mix(in oklab,var(--c-live) 55%,var(--hairline))}}.wp-window-chip.is-active{box-shadow:var(--shadow-inset-sm)}.wp-fleet-tile{border-radius:var(--radius-bento);min-width:0;transition:box-shadow .24s var(--ease-out-soft),border-color .24s var(--ease-out-soft),transform .24s var(--ease-out-soft);overflow:hidden}.wp-fleet-tile:hover{border-color:var(--hairline-strong);transform:translateY(-1px)}.wp-fleet-tile.is-active{background:var(--well);box-shadow:var(--shadow-inset),inset 0 0 0 1px var(--c-live)}@supports (color:color-mix(in lab,red,red)){.wp-fleet-tile.is-active{box-shadow:var(--shadow-inset),inset 0 0 0 1px color-mix(in oklab,var(--c-live) 35%,transparent)}}.wp-alert-tile{border-radius:var(--radius-tile);min-width:0;transition:border-color .24s var(--ease-out-soft),box-shadow .24s var(--ease-out-soft);overflow:hidden}.wp-alert-tile:hover{border-color:var(--hairline-strong);box-shadow:var(--shadow-raised-sm)}.wp-service-row{border-radius:var(--radius-tile);transition:border-color .24s var(--ease-out-soft),box-shadow .24s var(--ease-out-soft)}.wp-service-row.is-pinned{border-color:var(--c-live)}@supports (color:color-mix(in lab,red,red)){.wp-service-row.is-pinned{border-color:color-mix(in oklab,var(--c-live) 45%,var(--hairline))}}.wp-service-row.is-pinned{box-shadow:var(--shadow-raised-sm),inset 0 0 0 1px var(--c-live)}@supports (color:color-mix(in lab,red,red)){.wp-service-row.is-pinned{box-shadow:var(--shadow-raised-sm),inset 0 0 0 1px color-mix(in oklab,var(--c-live) 20%,transparent)}}.wp-progress-rail{z-index:50;transform-origin:0;background:linear-gradient(90deg,var(--c-live),var(--c-ok));width:100%;height:2px;display:block;position:sticky;top:0}.wp-topbar{z-index:40;border-bottom:1px solid var(--hairline);background:var(--bg);flex-direction:column;gap:0;min-width:0;display:flex;position:sticky;top:0}@supports (color:color-mix(in lab,red,red)){.wp-topbar{background:color-mix(in oklab,var(--bg) 86%,transparent)}}.wp-topbar{-webkit-backdrop-filter:blur(18px)saturate(1.15);transition:background .3s var(--ease-out-soft),border-color .3s var(--ease-out-soft)}.wp-topbar.is-scrolled{background:var(--bg)}@supports (color:color-mix(in lab,red,red)){.wp-topbar.is-scrolled{background:color-mix(in oklab,var(--bg) 94%,transparent)}}.wp-topbar.is-scrolled{box-shadow:var(--shadow-raised-sm)}.wp-topbar-inner{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 12px;min-width:0;padding:.6rem 1.25rem;display:flex}.wp-topbar-brand{flex:0 auto;align-items:center;gap:.55rem;min-width:0;display:inline-flex}.wp-topbar-icon{border-radius:var(--radius-tile);background:var(--c-live);justify-content:center;align-items:center;width:1.9rem;height:1.9rem;display:inline-flex}@supports (color:color-mix(in lab,red,red)){.wp-topbar-icon{background:color-mix(in oklab,var(--c-live) 14%,transparent)}}.wp-topbar-icon{border:1px solid var(--c-live)}@supports (color:color-mix(in lab,red,red)){.wp-topbar-icon{border:1px solid color-mix(in oklab,var(--c-live) 30%,var(--hairline))}}.wp-topbar-icon{flex:none}.wp-topbar-node{flex:220px;min-width:0;max-width:340px;position:relative}.wp-topbar-node-btn{width:100%;min-width:0;color:var(--ink);align-items:center;gap:.5rem;padding:.45rem .75rem;font-size:.78rem;font-weight:700;display:inline-flex}.wp-topbar-node-btn>span{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}.wp-topbar-dropdown{background:var(--surface-hi);-webkit-backdrop-filter:blur(18px)saturate(1.15);border:1px solid var(--hairline);min-width:260px;max-width:min(420px,90vw);max-height:320px;box-shadow:var(--shadow-raised);overflow-y:auto}.wp-topbar-status{border-radius:var(--radius-track);background:var(--well);border:1px solid var(--hairline);flex:none;align-items:center;gap:.5rem;min-width:0;padding:.3rem .65rem;display:inline-flex}.wp-topbar-controls{flex-wrap:wrap;flex:0 auto;align-items:center;gap:8px;min-width:0;display:flex}.wp-topbar-windows{border-radius:var(--radius-track);background:var(--well);border:1px solid var(--hairline);flex-wrap:wrap;align-items:center;gap:.35rem;min-width:0;padding:.25rem;display:flex}.wp-header-tabs{border-top:1px solid var(--hairline);padding:.45rem 1.25rem .55rem}.wp-header-tabs-inner{min-width:0}.wp-main{box-sizing:border-box;width:100%;min-width:0;max-width:100%;padding:1rem 1.25rem 2.5rem;display:block}.wp-tab-scroll{scrollbar-width:thin;overflow:auto hidden}.wp-stream-rail-wrap{border-radius:var(--radius-tile);background:var(--well);border:1px solid var(--hairline);flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.35rem 1rem;min-width:0;margin-bottom:.9rem;padding:.45rem .85rem;display:flex}.wp-stream-rail-wrap>*{min-width:0}.wp-footer{border-top:1px solid var(--hairline);min-width:0;color:var(--ink-3);flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.5rem 1rem;padding:.7rem 1.25rem 1.1rem;font-size:.68rem;font-weight:700;display:flex}.wp-footer>span{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}.wp-onboarding{border-radius:var(--radius-bento);border:1px solid var(--hairline);border-top-color:var(--hairline-strong);background:var(--surface);-webkit-backdrop-filter:blur(14px)saturate(1.12);box-shadow:var(--shadow-raised)}.wp-onboarding.is-unauthorized{border-color:var(--c-warn)}@supports (color:color-mix(in lab,red,red)){.wp-onboarding.is-unauthorized{border-color:color-mix(in oklab,var(--c-warn) 40%,var(--hairline))}}.wp-layout{align-items:flex-start;gap:1.25rem;width:100%;min-width:0;display:flex;container-type:inline-size}.wp-layout-body{flex:auto;width:100%;min-width:0}.wp-nav{box-sizing:border-box;border-right:1px solid var(--hairline);flex-direction:column;flex:0 0 220px;align-self:flex-start;gap:.25rem;width:220px;min-width:220px;max-height:calc(100vh - 6rem);padding:.5rem .75rem .5rem 0;display:flex;position:sticky;top:.75rem;overflow-y:auto}.wp-nav-item{border-radius:var(--radius-tile);width:100%;color:var(--ink-2);cursor:pointer;text-align:left;min-width:0;transition:background .2s var(--ease-out-soft),color .2s var(--ease-out-soft),box-shadow .2s var(--ease-out-soft);background:0 0;border:0;align-items:center;gap:.6rem;padding:.6rem .85rem;font-family:inherit;font-size:.78rem;font-weight:700;display:flex}.wp-nav-item.is-active{background:var(--well);color:var(--ink);box-shadow:var(--shadow-inset-sm),inset 0 0 0 1px var(--c-live)}@supports (color:color-mix(in lab,red,red)){.wp-nav-item.is-active{box-shadow:var(--shadow-inset-sm),inset 0 0 0 1px color-mix(in oklab,var(--c-live) 30%,transparent)}}.wp-nav-item:hover{background:var(--track);color:var(--ink)}.wp-nav-item span{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.wp-section{min-width:0;margin-top:1.25rem}.wp-section-title{letter-spacing:.05em;text-transform:uppercase;color:var(--ink-3);align-items:center;gap:.5rem;min-width:0;margin-bottom:.7rem;font-size:.8rem;font-weight:800;display:flex}.wp-section-title:after{content:"";background:var(--hairline);flex:auto;min-width:1rem;height:1px}.wp-kpi-strip{grid-template-columns:repeat(auto-fit,minmax(min(170px,100%),1fr));gap:.9rem;min-width:0;margin-bottom:.25rem;display:grid}.wp-kpi{border-radius:var(--radius-bento);background:var(--surface);border:1px solid var(--hairline);border-top-color:var(--hairline-strong);box-shadow:var(--shadow-raised-sm);min-width:0;padding:.9rem 1.1rem;overflow:hidden}.wp-kpi-value{letter-spacing:-.02em;font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1,"lnum" 1;text-overflow:ellipsis;white-space:nowrap;font-size:1.45rem;font-weight:800;line-height:1.1;overflow:hidden}.wp-kpi-label{color:var(--ink-3);text-transform:uppercase;letter-spacing:.07em;text-overflow:ellipsis;white-space:nowrap;margin-top:.25rem;font-size:.64rem;font-weight:700;overflow:hidden}@container (max-width:900px){.wp-nav{flex:0 0 64px;width:64px;min-width:64px;padding:.5rem .4rem}.wp-nav-item{justify-content:center;padding:.6rem .4rem}.wp-nav-item span{display:none}}@media(max-width:620px){.wp-layout{flex-direction:column;gap:.75rem}.wp-layout-body{flex:none;width:100%;min-width:0}.wp-nav{border-right:0;border-bottom:1px solid var(--hairline);flex-flow:wrap;flex:none;width:100%;min-width:0;max-height:none;padding:.4rem 0 .6rem;position:static}.wp-nav-item{flex:0 auto;width:auto;min-width:0;max-width:100%}.wp-nav-item span{text-overflow:ellipsis;white-space:nowrap;display:inline;overflow:hidden}}.wp-ribbon{border-bottom:1px solid var(--hairline);background:var(--surface);flex-wrap:wrap;align-items:center;gap:.5rem .75rem;padding:.65rem 1.25rem;display:flex}@supports (color:color-mix(in lab,red,red)){.wp-ribbon{background:color-mix(in oklab,var(--surface) 72%,transparent)}}.wp-ribbon{border-radius:var(--radius-bento-lg) var(--radius-bento-lg) 0 0}.wp-probe-error{color:var(--c-crit);font-size:.72rem;font-weight:700;line-height:1.5}.wp-empty-note{color:var(--ink-2);border-radius:var(--radius-tile);background:var(--track);box-shadow:var(--shadow-inset-sm);padding:.6rem .85rem;font-size:.74rem;font-weight:700;line-height:1.5}.wp-connect{flex-direction:column;gap:.9rem;width:100%;max-width:1060px;margin:0 auto;padding:1.5rem 1.25rem 3rem;display:flex}.wp-connect-head{border-radius:var(--radius-bento);background:var(--surface);align-items:center;gap:.85rem;padding:.9rem 1.1rem;display:flex}@supports (color:color-mix(in lab,red,red)){.wp-connect-head{background:color-mix(in oklab,var(--surface) 70%,transparent)}}.wp-connect-head{border:1px solid var(--hairline);box-shadow:var(--shadow-raised-sm)}.wp-connect-title{letter-spacing:-.025em;font-size:1.15rem;font-weight:800;line-height:1.1}.wp-theme-toggle{margin-left:auto}.wp-connect-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));align-items:start;gap:.9rem;display:grid}.wp-connect-card{padding:1.1rem 1.2rem 1.25rem}.wp-section-head{align-items:center;gap:.5rem;display:flex}.wp-section-step{letter-spacing:.06em;color:var(--ink-3);background:var(--track);box-shadow:var(--shadow-inset-sm);border-radius:999px;padding:.2rem .45rem;font-size:.66rem;font-weight:800}.wp-actions{flex-wrap:wrap;gap:.5rem;margin-top:1rem;display:flex}.wp-actions .neu-btn{flex:auto;justify-content:center;min-width:6.5rem}.wp-status-list{flex-direction:column;gap:.4rem;margin-top:.9rem;display:flex}.wp-status-row{grid-template-columns:5.5rem minmax(0,1fr);align-items:baseline;gap:.5rem;display:grid}.wp-status-row dd{margin:0}.wp-status-notes{flex-direction:column;gap:.4rem;margin-top:.75rem;display:flex}.wp-status-notes li{color:var(--ink-2);padding-left:.75rem;font-size:.72rem;font-weight:700;line-height:1.5;position:relative}.wp-status-notes li:before{content:"";background:var(--c-idle);border-radius:999px;width:.3rem;height:.3rem;position:absolute;top:.45rem;left:0}.wp-details{color:var(--ink-3);margin-top:.75rem;font-size:.7rem;font-weight:700}.wp-details summary,.wp-help-item summary{cursor:pointer;-webkit-user-select:none;user-select:none;align-items:center;gap:.35rem;list-style:none;display:inline-flex}.wp-details summary::-webkit-details-marker{display:none}.wp-help-item summary::-webkit-details-marker{display:none}.wp-details summary svg,.wp-help-item summary svg{transition:transform .18s var(--ease-out-soft)}.wp-details[open] summary svg,.wp-help-item[open] summary svg{transform:rotate(180deg)}.wp-scan-list{flex-direction:column;gap:.25rem;margin-top:.5rem;display:flex}.wp-scan-list li{color:var(--ink-3);background:var(--track);border-radius:10px;grid-template-columns:minmax(0,1fr) auto;gap:.5rem;padding:.3rem .5rem;font-size:.68rem;font-weight:700;display:grid}.wp-next-step{border-radius:var(--radius-tile);background:var(--track);flex-direction:column;gap:.3rem;margin-top:.9rem;padding:.7rem .85rem;display:flex}@supports (color:color-mix(in lab,red,red)){.wp-next-step{background:color-mix(in oklab,var(--track) 88%,var(--surface-lo))}}.wp-next-step{box-shadow:var(--shadow-inset-sm);color:var(--ink-2);font-size:.74rem;font-weight:700;line-height:1.5}.wp-connect-help{padding:1rem 1.15rem 1.15rem}.wp-help-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:.45rem;margin-top:.8rem;display:grid}.wp-help-item{border-radius:var(--radius-tile);background:var(--track);color:var(--ink-2);padding:.55rem .7rem;font-size:.74rem;font-weight:700}.wp-help-item.is-relevant{box-shadow:inset 0 0 0 1px var(--c-warn)}@supports (color:color-mix(in lab,red,red)){.wp-help-item.is-relevant{box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--c-warn) 55%,transparent)}}.wp-help-item.is-relevant summary{color:var(--c-warn)}.wp-help-item summary span:last-child{letter-spacing:-.01em}.wp-help-body{margin-top:.5rem;padding-left:1.15rem;line-height:1.55}.wp-help-body p{color:var(--ink-2)}.wp-help-body pre{color:var(--ink);white-space:pre-wrap;word-break:break-word;margin:0;font-family:ui-monospace,SF Mono,Menlo,monospace;font-size:.68rem;line-height:1.6}.wp-scan-candidates{flex-wrap:wrap;gap:.3rem;margin-top:.15rem;display:flex}.wp-scan-candidates li{background:var(--surface);border-radius:8px;padding:.15rem .4rem;font-family:ui-monospace,SF Mono,Menlo,monospace;font-size:.66rem}@supports (color:color-mix(in lab,red,red)){.wp-scan-candidates li{background:color-mix(in oklab,var(--surface) 70%,transparent)}}.wp-scan-candidates li{border:1px solid var(--hairline)}@media(max-width:720px){.wp-connect{padding:1rem .75rem 2rem}.wp-connect-head{flex-wrap:wrap}.wp-status-row{grid-template-columns:1fr;gap:.1rem}}@property --tw-rotate-x{syntax:"*";inherits:false}@property --tw-rotate-y{syntax:"*";inherits:false}@property --tw-rotate-z{syntax:"*";inherits:false}@property --tw-skew-x{syntax:"*";inherits:false}@property --tw-skew-y{syntax:"*";inherits:false}@property --tw-space-y-reverse{syntax:"*";inherits:false;initial-value:0}@property --tw-leading{syntax:"*";inherits:false}@property --tw-font-weight{syntax:"*";inherits:false}@property --tw-tracking{syntax:"*";inherits:false}@property --tw-ordinal{syntax:"*";inherits:false}@property --tw-slashed-zero{syntax:"*";inherits:false}@property --tw-numeric-figure{syntax:"*";inherits:false}@property --tw-numeric-spacing{syntax:"*";inherits:false}@property --tw-numeric-fraction{syntax:"*";inherits:false}@property --tw-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-shadow-color{syntax:"*";inherits:false}@property --tw-shadow-alpha{syntax:"<percentage>";inherits:false;initial-value:100%}@property --tw-inset-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-inset-shadow-color{syntax:"*";inherits:false}@property --tw-inset-shadow-alpha{syntax:"<percentage>";inherits:false;initial-value:100%}@property --tw-ring-color{syntax:"*";inherits:false}@property --tw-ring-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-inset-ring-color{syntax:"*";inherits:false}@property --tw-inset-ring-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-ring-inset{syntax:"*";inherits:false}@property --tw-ring-offset-width{syntax:"<length>";inherits:false;initial-value:0}@property --tw-ring-offset-color{syntax:"*";inherits:false;initial-value:#fff}@property --tw-ring-offset-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-blur{syntax:"*";inherits:false}@property --tw-brightness{syntax:"*";inherits:false}@property --tw-contrast{syntax:"*";inherits:false}@property --tw-grayscale{syntax:"*";inherits:false}@property --tw-hue-rotate{syntax:"*";inherits:false}@property --tw-invert{syntax:"*";inherits:false}@property --tw-opacity{syntax:"*";inherits:false}@property --tw-saturate{syntax:"*";inherits:false}@property --tw-sepia{syntax:"*";inherits:false}@property --tw-drop-shadow{syntax:"*";inherits:false}@property --tw-drop-shadow-color{syntax:"*";inherits:false}@property --tw-drop-shadow-alpha{syntax:"<percentage>";inherits:false;initial-value:100%}@property --tw-drop-shadow-size{syntax:"*";inherits:false}@property --tw-backdrop-blur{syntax:"*";inherits:false}@property --tw-backdrop-brightness{syntax:"*";inherits:false}@property --tw-backdrop-contrast{syntax:"*";inherits:false}@property --tw-backdrop-grayscale{syntax:"*";inherits:false}@property --tw-backdrop-hue-rotate{syntax:"*";inherits:false}@property --tw-backdrop-invert{syntax:"*";inherits:false}@property --tw-backdrop-opacity{syntax:"*";inherits:false}@property --tw-backdrop-saturate{syntax:"*";inherits:false}@property --tw-backdrop-sepia{syntax:"*";inherits:false}@property --tw-duration{syntax:"*";inherits:false}@property --tw-ease{syntax:"*";inherits:false}';
const ZS = (a) => a.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), KS = (a) => a.replace(
  /^([A-Z])|[\s-_]+(\w)/g,
  (i, r, l) => l ? l.toUpperCase() : r.toLowerCase()
), _v = (a) => {
  const i = KS(a);
  return i.charAt(0).toUpperCase() + i.slice(1);
}, T1 = (...a) => a.filter((i, r, l) => !!i && i.trim() !== "" && l.indexOf(i) === r).join(" ").trim(), QS = (a) => {
  for (const i in a)
    if (i.startsWith("aria-") || i === "role" || i === "title")
      return !0;
};
var PS = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
const JS = O.forwardRef(
  ({
    color: a = "currentColor",
    size: i = 24,
    strokeWidth: r = 2,
    absoluteStrokeWidth: l,
    className: f = "",
    children: d,
    iconNode: h,
    ...m
  }, y) => O.createElement(
    "svg",
    {
      ref: y,
      ...PS,
      width: i,
      height: i,
      stroke: a,
      strokeWidth: l ? Number(r) * 24 / Number(i) : r,
      className: T1("lucide", f),
      ...!d && !QS(m) && { "aria-hidden": "true" },
      ...m
    },
    [
      ...h.map(([x, v]) => O.createElement(x, v)),
      ...Array.isArray(d) ? d : [d]
    ]
  )
);
const he = (a, i) => {
  const r = O.forwardRef(
    ({ className: l, ...f }, d) => O.createElement(JS, {
      ref: d,
      iconNode: i,
      className: T1(
        `lucide-${ZS(_v(a))}`,
        `lucide-${a}`,
        l
      ),
      ...f
    })
  );
  return r.displayName = _v(a), r;
};
const FS = [
  [
    "path",
    {
      d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
      key: "169zse"
    }
  ]
], jt = he("activity", FS);
const WS = [
  [
    "path",
    {
      d: "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z",
      key: "hh9hay"
    }
  ],
  ["path", { d: "m3.3 7 8.7 5 8.7-5", key: "g66t2b" }],
  ["path", { d: "M12 22V12", key: "d0xqtd" }]
], IS = he("box", WS);
const eT = [
  [
    "path",
    {
      d: "M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z",
      key: "lc1i9w"
    }
  ],
  ["path", { d: "m7 16.5-4.74-2.85", key: "1o9zyk" }],
  ["path", { d: "m7 16.5 5-3", key: "va8pkn" }],
  ["path", { d: "M7 16.5v5.17", key: "jnp8gn" }],
  [
    "path",
    {
      d: "M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z",
      key: "8zsnat"
    }
  ],
  ["path", { d: "m17 16.5-5-3", key: "8arw3v" }],
  ["path", { d: "m17 16.5 4.74-2.85", key: "8rfmw" }],
  ["path", { d: "M17 16.5v5.17", key: "k6z78m" }],
  [
    "path",
    {
      d: "M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z",
      key: "1xygjf"
    }
  ],
  ["path", { d: "M12 8 7.26 5.15", key: "1vbdud" }],
  ["path", { d: "m12 8 4.74-2.85", key: "3rx089" }],
  ["path", { d: "M12 13.5V8", key: "1io7kd" }]
], rh = he("boxes", eT);
const tT = [
  [
    "path",
    { d: "M17 19a1 1 0 0 1-1-1v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1z", key: "trhst0" }
  ],
  ["path", { d: "M17 21v-2", key: "ds4u3f" }],
  ["path", { d: "M19 14V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V10", key: "1mo9zo" }],
  ["path", { d: "M21 21v-2", key: "eo0ou" }],
  ["path", { d: "M3 5V3", key: "1k5hjh" }],
  [
    "path",
    { d: "M4 10a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2z", key: "1dd30t" }
  ],
  ["path", { d: "M7 5V3", key: "1t1388" }]
], Sd = he("cable", tT);
const nT = [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]], j1 = he("check", nT);
const aT = [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]], oh = he("chevron-down", aT);
const iT = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3", key: "1u773s" }],
  ["path", { d: "M12 17h.01", key: "p32p05" }]
], sT = he("circle-question-mark", iT);
const lT = [
  ["path", { d: "M12 20v2", key: "1lh1kg" }],
  ["path", { d: "M12 2v2", key: "tus03m" }],
  ["path", { d: "M17 20v2", key: "1rnc9c" }],
  ["path", { d: "M17 2v2", key: "11trls" }],
  ["path", { d: "M2 12h2", key: "1t8f8n" }],
  ["path", { d: "M2 17h2", key: "7oei6x" }],
  ["path", { d: "M2 7h2", key: "asdhe0" }],
  ["path", { d: "M20 12h2", key: "1q8mjw" }],
  ["path", { d: "M20 17h2", key: "1fpfkl" }],
  ["path", { d: "M20 7h2", key: "1o8tra" }],
  ["path", { d: "M7 20v2", key: "4gnj0m" }],
  ["path", { d: "M7 2v2", key: "1i4yhu" }],
  ["rect", { x: "4", y: "4", width: "16", height: "16", rx: "2", key: "1vbyd7" }],
  ["rect", { x: "8", y: "8", width: "8", height: "8", rx: "1", key: "z9xiuo" }]
], gi = he("cpu", lT);
const rT = [
  ["ellipse", { cx: "12", cy: "5", rx: "9", ry: "3", key: "msslwz" }],
  ["path", { d: "M3 5V19A9 3 0 0 0 21 19V5", key: "1wlel7" }],
  ["path", { d: "M3 12A9 3 0 0 0 21 12", key: "mv7ke4" }]
], oT = he("database", rT);
const cT = [
  ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
  ["path", { d: "M10 14 21 3", key: "gplh6r" }],
  ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]
], Mv = he("external-link", cT);
const uT = [
  [
    "path",
    {
      d: "M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z",
      key: "484a7f"
    }
  ],
  ["path", { d: "M12 12v.01", key: "u5ubse" }]
], N1 = he("fan", uT);
const fT = [
  ["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", key: "1rqfz7" }],
  ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }],
  ["path", { d: "M10 9H8", key: "b1mrlr" }],
  ["path", { d: "M16 13H8", key: "t4e002" }],
  ["path", { d: "M16 17H8", key: "z1uh3a" }]
], dT = he("file-text", fT);
const hT = [
  ["path", { d: "m12 14 4-4", key: "9kzdfg" }],
  ["path", { d: "M3.34 19a10 10 0 1 1 17.32 0", key: "19p75a" }]
], mT = he("gauge", hT);
const pT = [
  ["line", { x1: "22", x2: "2", y1: "12", y2: "12", key: "1y58io" }],
  [
    "path",
    {
      d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",
      key: "oot6mr"
    }
  ],
  ["line", { x1: "6", x2: "6.01", y1: "16", y2: "16", key: "sgf278" }],
  ["line", { x1: "10", x2: "10.01", y1: "16", y2: "16", key: "1l4acy" }]
], k1 = he("hard-drive", pT);
const gT = [
  [
    "path",
    {
      d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",
      key: "1s6t7t"
    }
  ],
  ["circle", { cx: "16.5", cy: "7.5", r: ".5", fill: "currentColor", key: "w0ekpg" }]
], vT = he("key-round", gT);
const yT = [
  ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1", key: "1g98yp" }],
  ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1", key: "6d4xhi" }],
  ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1", key: "nxv5o0" }],
  ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1", key: "1bb6yr" }]
], ch = he("layout-grid", yT);
const xT = [
  ["path", { d: "M13 5h8", key: "a7qcls" }],
  ["path", { d: "M13 12h8", key: "h98zly" }],
  ["path", { d: "M13 19h8", key: "c3s6r1" }],
  ["path", { d: "m3 17 2 2 4-4", key: "1jhpwq" }],
  ["path", { d: "m3 7 2 2 4-4", key: "1obspn" }]
], bT = he("list-checks", xT);
const wT = [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
], If = he("lock", wT);
const ST = [
  ["path", { d: "M6 19v-3", key: "1nvgqn" }],
  ["path", { d: "M10 19v-3", key: "iu8nkm" }],
  ["path", { d: "M14 19v-3", key: "kcehxu" }],
  ["path", { d: "M18 19v-3", key: "1vh91z" }],
  ["path", { d: "M8 11V9", key: "63erz4" }],
  ["path", { d: "M16 11V9", key: "fru6f3" }],
  ["path", { d: "M12 11V9", key: "ha00sb" }],
  ["path", { d: "M2 15h20", key: "16ne18" }],
  [
    "path",
    {
      d: "M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1.1a2 2 0 0 0 0 3.837V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5.1a2 2 0 0 0 0-3.837Z",
      key: "lhddv3"
    }
  ]
], TT = he("memory-stick", ST);
const jT = [
  [
    "path",
    {
      d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
      key: "kfwtm"
    }
  ]
], A1 = he("moon", jT);
const NT = [
  ["rect", { x: "16", y: "16", width: "6", height: "6", rx: "1", key: "4q2zg0" }],
  ["rect", { x: "2", y: "16", width: "6", height: "6", rx: "1", key: "8cvhb9" }],
  ["rect", { x: "9", y: "2", width: "6", height: "6", rx: "1", key: "1egb70" }],
  ["path", { d: "M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3", key: "1jsf9p" }],
  ["path", { d: "M12 12V8", key: "2874zd" }]
], Td = he("network", NT);
const kT = [
  ["path", { d: "M12 17v5", key: "bb1du9" }],
  ["path", { d: "M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89", key: "znwnzq" }],
  ["path", { d: "m2 2 20 20", key: "1ooewy" }],
  [
    "path",
    {
      d: "M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11",
      key: "c9qhm2"
    }
  ]
], AT = he("pin-off", kT);
const ET = [
  ["path", { d: "M12 17v5", key: "bb1du9" }],
  [
    "path",
    {
      d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z",
      key: "1nkz8b"
    }
  ]
], _T = he("pin", ET);
const MT = [
  [
    "path",
    {
      d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
      key: "10ikf1"
    }
  ]
], CT = he("play", MT);
const zT = [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
], uh = he("plus", zT);
const OT = [
  ["path", { d: "M16.247 7.761a6 6 0 0 1 0 8.478", key: "1fwjs5" }],
  ["path", { d: "M19.075 4.933a10 10 0 0 1 0 14.134", key: "ehdyv1" }],
  ["path", { d: "M4.925 19.067a10 10 0 0 1 0-14.134", key: "1q22gi" }],
  ["path", { d: "M7.753 16.239a6 6 0 0 1 0-8.478", key: "r2q7qm" }],
  ["circle", { cx: "12", cy: "12", r: "2", key: "1c9p78" }]
], RT = he("radio", OT);
const DT = [
  ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
  ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
  ["path", { d: "M8 16H3v5", key: "1cv678" }]
], Xl = he("refresh-cw", DT);
const VT = [
  [
    "path",
    {
      d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
      key: "1c8476"
    }
  ],
  ["path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7", key: "1ydtos" }],
  ["path", { d: "M7 3v4a1 1 0 0 0 1 1h7", key: "t51u73" }]
], UT = he("save", VT);
const LT = [
  ["path", { d: "M3 7V5a2 2 0 0 1 2-2h2", key: "aa7l1z" }],
  ["path", { d: "M17 3h2a2 2 0 0 1 2 2v2", key: "4qcy5o" }],
  ["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2", key: "6vwrx8" }],
  ["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2", key: "ioqczr" }],
  ["path", { d: "M7 12h10", key: "b7w52i" }]
], BT = he("scan-line", LT);
const HT = [
  ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
], fh = he("search", HT);
const qT = [
  [
    "path",
    {
      d: "M6 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2",
      key: "4b9dqc"
    }
  ],
  [
    "path",
    {
      d: "M6 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2",
      key: "22nnkd"
    }
  ],
  ["path", { d: "M6 6h.01", key: "1utrut" }],
  ["path", { d: "M6 18h.01", key: "uhywen" }],
  ["path", { d: "m13 6-4 6h6l-4 6", key: "14hqih" }]
], Al = he("server-crash", qT);
const YT = [
  ["rect", { width: "20", height: "8", x: "2", y: "2", rx: "2", ry: "2", key: "ngkwjq" }],
  ["rect", { width: "20", height: "8", x: "2", y: "14", rx: "2", ry: "2", key: "iecqi9" }],
  ["line", { x1: "6", x2: "6.01", y1: "6", y2: "6", key: "16zg32" }],
  ["line", { x1: "6", x2: "6.01", y1: "18", y2: "18", key: "nzw8ys" }]
], La = he("server", YT);
const GT = [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ],
  ["path", { d: "M12 8v4", key: "1got3b" }],
  ["path", { d: "M12 16h.01", key: "1drbdi" }]
], Hn = he("shield-alert", GT);
const XT = [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
], E1 = he("shield-check", XT);
const $T = [
  ["path", { d: "M10 8h4", key: "1sr2af" }],
  ["path", { d: "M12 21v-9", key: "17s77i" }],
  ["path", { d: "M12 8V3", key: "13r4qs" }],
  ["path", { d: "M17 16h4", key: "h1uq16" }],
  ["path", { d: "M19 12V3", key: "o1uvq1" }],
  ["path", { d: "M19 21v-5", key: "qua636" }],
  ["path", { d: "M3 14h4", key: "bcjad9" }],
  ["path", { d: "M5 10V3", key: "cb8scm" }],
  ["path", { d: "M5 21v-7", key: "1w1uti" }]
], ZT = he("sliders-vertical", $T);
const KT = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]
], QT = he("square", KT);
const PT = [
  ["circle", { cx: "12", cy: "12", r: "4", key: "4exip2" }],
  ["path", { d: "M12 2v2", key: "tus03m" }],
  ["path", { d: "M12 20v2", key: "1lh1kg" }],
  ["path", { d: "m4.93 4.93 1.41 1.41", key: "149t6j" }],
  ["path", { d: "m17.66 17.66 1.41 1.41", key: "ptbguv" }],
  ["path", { d: "M2 12h2", key: "1t8f8n" }],
  ["path", { d: "M20 12h2", key: "1q8mjw" }],
  ["path", { d: "m6.34 17.66-1.41 1.41", key: "1m8zz5" }],
  ["path", { d: "m19.07 4.93-1.41 1.41", key: "1shlcs" }]
], _1 = he("sun", PT);
const JT = [
  [
    "path",
    {
      d: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z",
      key: "vktsd0"
    }
  ],
  ["circle", { cx: "7.5", cy: "7.5", r: ".5", fill: "currentColor", key: "kqv944" }]
], FT = he("tag", JT);
const WT = [
  ["path", { d: "M12 19h8", key: "baeox8" }],
  ["path", { d: "m4 17 6-6-6-6", key: "1yngyt" }]
], jd = he("terminal", WT);
const IT = [
  ["path", { d: "M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z", key: "17jzev" }]
], ej = he("thermometer", IT);
const tj = [
  ["path", { d: "M10 11v6", key: "nco0om" }],
  ["path", { d: "M14 11v6", key: "outv1u" }],
  ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", key: "miytrc" }],
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", key: "e791ji" }]
], M1 = he("trash-2", tj);
const nj = [
  [
    "path",
    {
      d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
      key: "wmoenq"
    }
  ],
  ["path", { d: "M12 9v4", key: "juzpu7" }],
  ["path", { d: "M12 17h.01", key: "p32p05" }]
], Nd = he("triangle-alert", nj);
const aj = [
  ["path", { d: "M12 20h.01", key: "zekei9" }],
  ["path", { d: "M8.5 16.429a5 5 0 0 1 7 0", key: "1bycff" }],
  ["path", { d: "M5 12.859a10 10 0 0 1 5.17-2.69", key: "1dl1wf" }],
  ["path", { d: "M19 12.859a10 10 0 0 0-2.007-1.523", key: "4k23kn" }],
  ["path", { d: "M2 8.82a15 15 0 0 1 4.177-2.643", key: "1grhjp" }],
  ["path", { d: "M22 8.82a15 15 0 0 0-11.288-3.764", key: "z3jwby" }],
  ["path", { d: "m2 2 20 20", key: "1ooewy" }]
], Cv = he("wifi-off", aj);
const ij = [
  ["path", { d: "M12 20h.01", key: "zekei9" }],
  ["path", { d: "M2 8.82a15 15 0 0 1 20 0", key: "dnpr2z" }],
  ["path", { d: "M5 12.859a10 10 0 0 1 14 0", key: "1x1e6c" }],
  ["path", { d: "M8.5 16.429a5 5 0 0 1 7 0", key: "1bycff" }]
], zv = he("wifi", ij);
const sj = [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
], dh = he("x", sj);
const lj = [
  [
    "path",
    {
      d: "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",
      key: "1xq2db"
    }
  ]
], bs = he("zap", lj), hh = O.createContext({});
function ks(a) {
  const i = O.useRef(null);
  return i.current === null && (i.current = a()), i.current;
}
const rj = typeof window < "u", $l = rj ? O.useLayoutEffect : O.useEffect, ac = /* @__PURE__ */ O.createContext(null);
function mh(a, i) {
  a.indexOf(i) === -1 && a.push(i);
}
function Xo(a, i) {
  const r = a.indexOf(i);
  r > -1 && a.splice(r, 1);
}
const Sn = (a, i, r) => r > i ? i : r < a ? a : r;
let ic = () => {
};
const Ba = {}, C1 = (a) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(a), z1 = (a) => typeof a == "object" && a !== null, O1 = (a) => /^0[^.\s]+$/u.test(a);
// @__NO_SIDE_EFFECTS__
function R1(a) {
  let i;
  return () => (i === void 0 && (i = a()), i);
}
const Ot = /* @__NO_SIDE_EFFECTS__ */ (a) => a, Zl = (...a) => a.reduce((i, r) => (l) => r(i(l))), Ss = /* @__NO_SIDE_EFFECTS__ */ (a, i, r) => {
  const l = i - a;
  return l ? (r - a) / l : 1;
};
class ph {
  constructor() {
    this.subscriptions = [];
  }
  add(i) {
    return mh(this.subscriptions, i), () => Xo(this.subscriptions, i);
  }
  notify(i, r, l) {
    const f = this.subscriptions.length;
    if (f)
      if (f === 1)
        this.subscriptions[0](i, r, l);
      else
        for (let d = 0; d < f; d++) {
          const h = this.subscriptions[d];
          h && h(i, r, l);
        }
  }
  getSize() {
    return this.subscriptions.length;
  }
  clear() {
    this.subscriptions.length = 0;
  }
}
const $t = /* @__NO_SIDE_EFFECTS__ */ (a) => a * 1e3, nn = /* @__NO_SIDE_EFFECTS__ */ (a) => a / 1e3, gh = /* @__NO_SIDE_EFFECTS__ */ (a, i) => i ? a * (1e3 / i) : 0, D1 = (a, i, r) => (((1 - 3 * r + 3 * i) * a + (3 * r - 6 * i)) * a + 3 * i) * a, oj = 1e-7, cj = 12;
function uj(a, i, r, l, f) {
  let d, h, m = 0;
  do
    h = i + (r - i) / 2, d = D1(h, l, f) - a, d > 0 ? r = h : i = h;
  while (Math.abs(d) > oj && ++m < cj);
  return h;
}
// @__NO_SIDE_EFFECTS__
function Kl(a, i, r, l) {
  if (a === i && r === l)
    return Ot;
  const f = (d) => uj(d, 0, 1, a, r);
  return (d) => d === 0 || d === 1 ? d : D1(f(d), i, l);
}
const V1 = /* @__NO_SIDE_EFFECTS__ */ (a) => (i) => i <= 0.5 ? a(2 * i) / 2 : (2 - a(2 * (1 - i))) / 2, U1 = /* @__NO_SIDE_EFFECTS__ */ (a) => (i) => 1 - a(1 - i), L1 = /* @__PURE__ */ Kl(0.33, 1.53, 0.69, 0.99), vh = /* @__PURE__ */ U1(L1), B1 = /* @__PURE__ */ V1(vh), H1 = (a) => a >= 1 ? 1 : (a *= 2) < 1 ? 0.5 * vh(a) : 0.5 * (2 - Math.pow(2, -10 * (a - 1))), yh = (a) => 1 - Math.sin(Math.acos(a)), q1 = /* @__PURE__ */ U1(yh), Y1 = /* @__PURE__ */ V1(yh), fj = /* @__PURE__ */ Kl(0.42, 0, 1, 1), dj = /* @__PURE__ */ Kl(0, 0, 0.58, 1), G1 = /* @__PURE__ */ Kl(0.42, 0, 0.58, 1), hj = /* @__NO_SIDE_EFFECTS__ */ (a) => Array.isArray(a) && typeof a[0] != "number", X1 = /* @__NO_SIDE_EFFECTS__ */ (a) => Array.isArray(a) && typeof a[0] == "number", mj = {
  linear: Ot,
  easeIn: fj,
  easeInOut: G1,
  easeOut: dj,
  circIn: yh,
  circInOut: Y1,
  circOut: q1,
  backIn: vh,
  backInOut: B1,
  backOut: L1,
  anticipate: H1
}, pj = (a) => typeof a == "string", Ov = (a) => {
  if (/* @__PURE__ */ X1(a)) {
    ic(a.length === 4);
    const [i, r, l, f] = a;
    return /* @__PURE__ */ Kl(i, r, l, f);
  } else if (pj(a))
    return mj[a];
  return a;
}, Eo = [
  "setup",
  // Compute
  "read",
  // Read
  "resolveKeyframes",
  // Write/Read/Write/Read
  "preUpdate",
  // Compute
  "update",
  // Compute
  "preRender",
  // Compute
  "render",
  // Write
  "postRender"
  // Compute
];
function gj(a) {
  let i = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), l = !1, f = !1;
  const d = /* @__PURE__ */ new WeakSet();
  let h = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  };
  function m(x) {
    d.has(x) && (y.schedule(x), a()), x(h);
  }
  const y = {
    /**
     * Schedule a process to run on the next frame.
     */
    schedule: (x, v = !1, g = !1) => {
      const T = g && l ? i : r;
      return v && d.add(x), T.add(x), x;
    },
    /**
     * Cancel the provided callback from running on the next frame.
     */
    cancel: (x) => {
      r.delete(x), d.delete(x);
    },
    /**
     * Execute all schedule callbacks.
     */
    process: (x) => {
      if (h = x, l) {
        f = !0;
        return;
      }
      l = !0;
      const v = i;
      i = r, r = v, i.forEach(m), i.clear(), l = !1, f && (f = !1, y.process(x));
    }
  };
  return y;
}
const vj = 40;
function $1(a, i) {
  let r = !1, l = !0;
  const f = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, d = () => r = !0, h = Eo.reduce((U, H) => (U[H] = gj(d), U), {}), { setup: m, read: y, resolveKeyframes: x, preUpdate: v, update: g, preRender: w, render: T, postRender: A } = h, N = () => {
    const U = Ba.useManualTiming, H = U ? f.timestamp : performance.now();
    r = !1, U || (f.delta = l ? 1e3 / 60 : Math.max(Math.min(H - f.timestamp, vj), 1)), f.timestamp = H, f.isProcessing = !0, m.process(f), y.process(f), x.process(f), v.process(f), g.process(f), w.process(f), T.process(f), A.process(f), f.isProcessing = !1, r && i && (l = !1, a(N));
  }, C = () => {
    r = !0, l = !0, f.isProcessing || a(N);
  };
  return { schedule: Eo.reduce((U, H) => {
    const Z = h[H];
    return U[H] = (G, K = !1, Y = !1) => (r || C(), Z.schedule(G, K, Y)), U;
  }, {}), cancel: (U) => {
    for (let H = 0; H < Eo.length; H++)
      h[Eo[H]].cancel(U);
  }, state: f, steps: h };
}
const { schedule: ke, cancel: sn, state: ct, steps: ed } = /* @__PURE__ */ $1(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Ot, !0);
let Vo;
function yj() {
  Vo = void 0;
}
const Nt = {
  now: () => (Vo === void 0 && Nt.set(ct.isProcessing || Ba.useManualTiming ? ct.timestamp : performance.now()), Vo),
  set: (a) => {
    Vo = a, queueMicrotask(yj);
  }
}, Z1 = (a) => (i) => typeof i == "string" && i.startsWith(a), K1 = /* @__PURE__ */ Z1("--"), xj = /* @__PURE__ */ Z1("var(--"), xh = (a) => xj(a) ? bj.test(a.split("/*")[0].trim()) : !1, bj = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Rv(a) {
  return typeof a != "string" ? !1 : a.split("/*")[0].includes("var(--");
}
const As = {
  test: (a) => typeof a == "number",
  parse: parseFloat,
  transform: (a) => a
}, Hl = {
  ...As,
  transform: (a) => Sn(0, 1, a)
}, _o = {
  ...As,
  default: 1
}, Ol = (a) => Math.round(a * 1e5) / 1e5, bh = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function wj(a) {
  return a == null;
}
const Sj = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, wh = (a, i) => (r) => !!(typeof r == "string" && Sj.test(r) && r.startsWith(a) || i && !wj(r) && Object.prototype.hasOwnProperty.call(r, i)), Q1 = (a, i, r) => (l) => {
  if (typeof l != "string")
    return l;
  const [f, d, h, m] = l.match(bh);
  return {
    [a]: parseFloat(f),
    [i]: parseFloat(d),
    [r]: parseFloat(h),
    alpha: m !== void 0 ? parseFloat(m) : 1
  };
}, Tj = (a) => Sn(0, 255, a), td = {
  ...As,
  transform: (a) => Math.round(Tj(a))
}, mi = {
  test: /* @__PURE__ */ wh("rgb", "red"),
  parse: /* @__PURE__ */ Q1("red", "green", "blue"),
  transform: ({ red: a, green: i, blue: r, alpha: l = 1 }) => "rgba(" + td.transform(a) + ", " + td.transform(i) + ", " + td.transform(r) + ", " + Ol(Hl.transform(l)) + ")"
};
function jj(a) {
  let i = "", r = "", l = "", f = "";
  return a.length > 5 ? (i = a.substring(1, 3), r = a.substring(3, 5), l = a.substring(5, 7), f = a.substring(7, 9)) : (i = a.substring(1, 2), r = a.substring(2, 3), l = a.substring(3, 4), f = a.substring(4, 5), i += i, r += r, l += l, f += f), {
    red: parseInt(i, 16),
    green: parseInt(r, 16),
    blue: parseInt(l, 16),
    alpha: f ? parseInt(f, 16) / 255 : 1
  };
}
const kd = {
  test: /* @__PURE__ */ wh("#"),
  parse: jj,
  transform: mi.transform
}, Ql = /* @__NO_SIDE_EFFECTS__ */ (a) => ({
  test: (i) => typeof i == "string" && i.endsWith(a) && i.split(" ").length === 1,
  parse: parseFloat,
  transform: (i) => `${i}${a}`
}), ia = /* @__PURE__ */ Ql("deg"), Bn = /* @__PURE__ */ Ql("%"), te = /* @__PURE__ */ Ql("px"), Nj = /* @__PURE__ */ Ql("vh"), kj = /* @__PURE__ */ Ql("vw"), Dv = {
  ...Bn,
  parse: (a) => Bn.parse(a) / 100,
  transform: (a) => Bn.transform(a * 100)
}, gs = {
  test: /* @__PURE__ */ wh("hsl", "hue"),
  parse: /* @__PURE__ */ Q1("hue", "saturation", "lightness"),
  transform: ({ hue: a, saturation: i, lightness: r, alpha: l = 1 }) => "hsla(" + Math.round(a) + ", " + Bn.transform(Ol(i)) + ", " + Bn.transform(Ol(r)) + ", " + Ol(Hl.transform(l)) + ")"
}, tt = {
  test: (a) => mi.test(a) || kd.test(a) || gs.test(a),
  parse: (a) => mi.test(a) ? mi.parse(a) : gs.test(a) ? gs.parse(a) : kd.parse(a),
  transform: (a) => typeof a == "string" ? a : a.hasOwnProperty("red") ? mi.transform(a) : gs.transform(a),
  getAnimatableNone: (a) => {
    const i = tt.parse(a);
    return i.alpha = 0, tt.transform(i);
  }
}, Aj = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;
function Ej(a) {
  return isNaN(a) && typeof a == "string" && (a.match(bh)?.length || 0) + (a.match(Aj)?.length || 0) > 0;
}
const P1 = "number", J1 = "color", _j = "var", Mj = "var(", Vv = "${}", Cj = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Ts(a) {
  const i = a.toString(), r = [], l = {
    color: [],
    number: [],
    var: []
  }, f = [];
  let d = 0;
  const m = i.replace(Cj, (y) => (tt.test(y) ? (l.color.push(d), f.push(J1), r.push(tt.parse(y))) : y.startsWith(Mj) ? (l.var.push(d), f.push(_j), r.push(y)) : (l.number.push(d), f.push(P1), r.push(parseFloat(y))), ++d, Vv)).split(Vv);
  return { values: r, split: m, indexes: l, types: f };
}
function zj(a) {
  return Ts(a).values;
}
function F1({ split: a, types: i }) {
  const r = a.length;
  return (l) => {
    let f = "";
    for (let d = 0; d < r; d++)
      if (f += a[d], l[d] !== void 0) {
        const h = i[d];
        h === P1 ? f += Ol(l[d]) : h === J1 ? f += tt.transform(l[d]) : f += l[d];
      }
    return f;
  };
}
function Oj(a) {
  return F1(Ts(a));
}
const Rj = (a) => typeof a == "number" ? 0 : tt.test(a) ? tt.getAnimatableNone(a) : a, Dj = (a, i) => typeof a == "number" ? i?.trim().endsWith("/") ? a : 0 : Rj(a);
function Vj(a) {
  const i = Ts(a);
  return F1(i)(i.values.map((l, f) => Dj(l, i.split[f])));
}
const xn = {
  test: Ej,
  parse: zj,
  createTransformer: Oj,
  getAnimatableNone: Vj
};
function nd(a, i, r) {
  return r < 0 && (r += 1), r > 1 && (r -= 1), r < 1 / 6 ? a + (i - a) * 6 * r : r < 1 / 2 ? i : r < 2 / 3 ? a + (i - a) * (2 / 3 - r) * 6 : a;
}
function Uj({ hue: a, saturation: i, lightness: r, alpha: l }) {
  a /= 360, i /= 100, r /= 100;
  let f = 0, d = 0, h = 0;
  if (!i)
    f = d = h = r;
  else {
    const m = r < 0.5 ? r * (1 + i) : r + i - r * i, y = 2 * r - m;
    f = nd(y, m, a + 1 / 3), d = nd(y, m, a), h = nd(y, m, a - 1 / 3);
  }
  return {
    red: Math.round(f * 255),
    green: Math.round(d * 255),
    blue: Math.round(h * 255),
    alpha: l
  };
}
function $o(a, i) {
  return (r) => r > 0 ? i : a;
}
const He = (a, i, r) => a + (i - a) * r, ad = (a, i, r) => {
  const l = a * a, f = r * (i * i - l) + l;
  return f < 0 ? 0 : Math.sqrt(f);
}, Lj = [kd, mi, gs], Bj = (a) => Lj.find((i) => i.test(a));
function Uv(a) {
  const i = Bj(a);
  if (!i)
    return !1;
  let r = i.parse(a);
  return i === gs && (r = Uj(r)), r;
}
const Lv = (a, i) => {
  const r = Uv(a), l = Uv(i);
  if (!r || !l)
    return $o(a, i);
  const f = { ...r };
  return (d) => (f.red = ad(r.red, l.red, d), f.green = ad(r.green, l.green, d), f.blue = ad(r.blue, l.blue, d), f.alpha = He(r.alpha, l.alpha, d), mi.transform(f));
}, Ad = /* @__PURE__ */ new Set(["none", "hidden"]);
function Hj(a, i) {
  return Ad.has(a) ? (r) => r <= 0 ? a : i : (r) => r >= 1 ? i : a;
}
function qj(a, i) {
  return (r) => He(a, i, r);
}
function Sh(a) {
  return typeof a == "number" ? qj : typeof a == "string" ? xh(a) ? $o : tt.test(a) ? Lv : Xj : Array.isArray(a) ? W1 : typeof a == "object" ? tt.test(a) ? Lv : Yj : $o;
}
function W1(a, i) {
  const r = [...a], l = r.length, f = a.map((d, h) => Sh(d)(d, i[h]));
  return (d) => {
    for (let h = 0; h < l; h++)
      r[h] = f[h](d);
    return r;
  };
}
function Yj(a, i) {
  const r = { ...a, ...i }, l = {};
  for (const f in r)
    a[f] !== void 0 && i[f] !== void 0 && (l[f] = Sh(a[f])(a[f], i[f]));
  return (f) => {
    for (const d in l)
      r[d] = l[d](f);
    return r;
  };
}
function Gj(a, i) {
  const r = [], l = { color: 0, var: 0, number: 0 };
  for (let f = 0; f < i.values.length; f++) {
    const d = i.types[f], h = a.indexes[d][l[d]], m = a.values[h] ?? 0;
    r[f] = m, l[d]++;
  }
  return r;
}
const Xj = (a, i) => {
  const r = xn.createTransformer(i), l = Ts(a), f = Ts(i);
  return l.indexes.var.length === f.indexes.var.length && l.indexes.color.length === f.indexes.color.length && l.indexes.number.length >= f.indexes.number.length ? Ad.has(a) && !f.values.length || Ad.has(i) && !l.values.length ? Hj(a, i) : Zl(W1(Gj(l, f), f.values), r) : $o(a, i);
};
function I1(a, i, r) {
  return typeof a == "number" && typeof i == "number" && typeof r == "number" ? He(a, i, r) : Sh(a)(a, i);
}
const $j = (a) => {
  const i = ({ timestamp: r }) => a(r);
  return {
    start: (r = !0) => ke.update(i, r),
    stop: () => sn(i),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => ct.isProcessing ? ct.timestamp : Nt.now()
  };
}, ex = (a, i, r = 10) => {
  let l = "";
  const f = Math.max(Math.round(i / r), 2);
  for (let d = 0; d < f; d++)
    l += Math.round(a(d / (f - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${l.substring(0, l.length - 2)})`;
}, Zo = 2e4;
function Th(a) {
  let i = 0;
  const r = 50;
  let l = a.next(i);
  for (; !l.done && i < Zo; )
    i += r, l = a.next(i);
  return i >= Zo ? 1 / 0 : i;
}
function Zj(a, i = 100, r) {
  const l = r({ ...a, keyframes: [0, i] }), f = Math.min(Th(l), Zo);
  return {
    type: "keyframes",
    ease: (d) => l.next(f * d).value / i,
    duration: /* @__PURE__ */ nn(f)
  };
}
const Qe = {
  // Default spring physics
  stiffness: 100,
  damping: 10,
  mass: 1,
  velocity: 0,
  // Default duration/bounce-based options
  duration: 800,
  // in ms
  bounce: 0.3,
  visualDuration: 0.3,
  // in seconds
  // Rest thresholds
  restSpeed: {
    granular: 0.01,
    default: 2
  },
  restDelta: {
    granular: 5e-3,
    default: 0.5
  },
  // Limits
  minDuration: 0.01,
  // in seconds
  maxDuration: 10,
  // in seconds
  minDamping: 0.05,
  maxDamping: 1
};
function Ed(a, i) {
  return a * Math.sqrt(1 - i * i);
}
const Kj = 12;
function Qj(a, i, r) {
  let l = r;
  for (let f = 1; f < Kj; f++)
    l = l - a(l) / i(l);
  return l;
}
const id = 1e-3;
function Pj({ duration: a = Qe.duration, bounce: i = Qe.bounce, velocity: r = Qe.velocity, mass: l = Qe.mass }) {
  let f, d, h = 1 - i;
  h = Sn(Qe.minDamping, Qe.maxDamping, h), a = Sn(Qe.minDuration, Qe.maxDuration, /* @__PURE__ */ nn(a)), h < 1 ? (f = (x) => {
    const v = x * h, g = v * a, w = v - r, T = Ed(x, h), A = Math.exp(-g);
    return id - w / T * A;
  }, d = (x) => {
    const g = x * h * a, w = g * r + r, T = Math.pow(h, 2) * Math.pow(x, 2) * a, A = Math.exp(-g), N = Ed(Math.pow(x, 2), h);
    return (-f(x) + id > 0 ? -1 : 1) * ((w - T) * A) / N;
  }) : (f = (x) => {
    const v = Math.exp(-x * a), g = (x - r) * a + 1;
    return -id + v * g;
  }, d = (x) => {
    const v = Math.exp(-x * a), g = (r - x) * (a * a);
    return v * g;
  });
  const m = 5 / a, y = Qj(f, d, m);
  if (a = /* @__PURE__ */ $t(a), isNaN(y))
    return {
      stiffness: Qe.stiffness,
      damping: Qe.damping,
      duration: a
    };
  {
    const x = Math.pow(y, 2) * l;
    return {
      stiffness: x,
      damping: h * 2 * Math.sqrt(l * x),
      duration: a
    };
  }
}
const Jj = ["duration", "bounce"], Fj = ["stiffness", "damping", "mass"];
function Bv(a, i) {
  return i.some((r) => a[r] !== void 0);
}
function Wj(a) {
  let i = {
    velocity: Qe.velocity,
    stiffness: Qe.stiffness,
    damping: Qe.damping,
    mass: Qe.mass,
    isResolvedFromDuration: !1,
    ...a
  };
  if (!Bv(a, Fj) && Bv(a, Jj))
    if (i.velocity = 0, a.visualDuration) {
      const r = a.visualDuration, l = 2 * Math.PI / (r * 1.2), f = l * l, d = 2 * Sn(0.05, 1, 1 - (a.bounce || 0)) * Math.sqrt(f);
      i = {
        ...i,
        mass: Qe.mass,
        stiffness: f,
        damping: d
      };
    } else {
      const r = Pj({ ...a, velocity: 0 });
      i = {
        ...i,
        ...r,
        mass: Qe.mass
      }, i.isResolvedFromDuration = !0;
    }
  return i;
}
function Ko(a = Qe.visualDuration, i = Qe.bounce) {
  const r = typeof a != "object" ? {
    visualDuration: a,
    keyframes: [0, 1],
    bounce: i
  } : a;
  let { restSpeed: l, restDelta: f } = r;
  const d = r.keyframes[0], h = r.keyframes[r.keyframes.length - 1], m = { done: !1, value: d }, { stiffness: y, damping: x, mass: v, duration: g, velocity: w, isResolvedFromDuration: T } = Wj({
    ...r,
    velocity: -/* @__PURE__ */ nn(r.velocity || 0)
  }), A = w || 0, N = x / (2 * Math.sqrt(y * v)), C = h - d, V = /* @__PURE__ */ nn(Math.sqrt(y / v)), q = Math.abs(C) < 5;
  l || (l = q ? Qe.restSpeed.granular : Qe.restSpeed.default), f || (f = q ? Qe.restDelta.granular : Qe.restDelta.default);
  let U, H, Z, G, K, Y;
  if (N < 1)
    Z = Ed(V, N), G = (A + N * V * C) / Z, U = (Q) => {
      const ce = Math.exp(-N * V * Q);
      return h - ce * (G * Math.sin(Z * Q) + C * Math.cos(Z * Q));
    }, K = N * V * G + C * Z, Y = N * V * C - G * Z, H = (Q) => Math.exp(-N * V * Q) * (K * Math.sin(Z * Q) + Y * Math.cos(Z * Q));
  else if (N === 1) {
    U = (ce) => h - Math.exp(-V * ce) * (C + (A + V * C) * ce);
    const Q = A + V * C;
    H = (ce) => Math.exp(-V * ce) * (V * Q * ce - A);
  } else {
    const Q = V * Math.sqrt(N * N - 1);
    U = (me) => {
      const Ae = Math.exp(-N * V * me), P = Math.min(Q * me, 300);
      return h - Ae * ((A + N * V * C) * Math.sinh(P) + Q * C * Math.cosh(P)) / Q;
    };
    const ce = (A + N * V * C) / Q, $ = N * V * ce - C * Q, Le = N * V * C - ce * Q;
    H = (me) => {
      const Ae = Math.exp(-N * V * me), P = Math.min(Q * me, 300);
      return Ae * ($ * Math.sinh(P) + Le * Math.cosh(P));
    };
  }
  const ae = {
    calculatedDuration: T && g || null,
    velocity: (Q) => /* @__PURE__ */ $t(H(Q)),
    next: (Q) => {
      if (!T && N < 1) {
        const $ = Math.exp(-N * V * Q), Le = Math.sin(Z * Q), me = Math.cos(Z * Q), Ae = h - $ * (G * Le + C * me), P = /* @__PURE__ */ $t($ * (K * Le + Y * me));
        return m.done = Math.abs(P) <= l && Math.abs(h - Ae) <= f, m.value = m.done ? h : Ae, m;
      }
      const ce = U(Q);
      if (T)
        m.done = Q >= g;
      else {
        const $ = /* @__PURE__ */ $t(H(Q));
        m.done = Math.abs($) <= l && Math.abs(h - ce) <= f;
      }
      return m.value = m.done ? h : ce, m;
    },
    toString: () => {
      const Q = Math.min(Th(ae), Zo), ce = ex(($) => ae.next(Q * $).value, Q, 30);
      return Q + "ms " + ce;
    },
    toTransition: () => {
    }
  };
  return ae;
}
Ko.applyToOptions = (a) => {
  const i = Zj(a, 100, Ko);
  return a.ease = i.ease, a.duration = /* @__PURE__ */ $t(i.duration), a.type = "keyframes", a;
};
const Ij = 5;
function tx(a, i, r) {
  const l = Math.max(i - Ij, 0);
  return /* @__PURE__ */ gh(r - a(l), i - l);
}
function _d({ keyframes: a, velocity: i = 0, power: r = 0.8, timeConstant: l = 325, bounceDamping: f = 10, bounceStiffness: d = 500, modifyTarget: h, min: m, max: y, restDelta: x = 0.5, restSpeed: v }) {
  const g = a[0], w = {
    done: !1,
    value: g
  }, T = (Y) => m !== void 0 && Y < m || y !== void 0 && Y > y, A = (Y) => m === void 0 ? y : y === void 0 || Math.abs(m - Y) < Math.abs(y - Y) ? m : y;
  let N = r * i;
  const C = g + N, V = h === void 0 ? C : h(C);
  V !== C && (N = V - g);
  const q = (Y) => -N * Math.exp(-Y / l), U = (Y) => V + q(Y), H = (Y) => {
    const ae = q(Y), Q = U(Y);
    w.done = Math.abs(ae) <= x, w.value = w.done ? V : Q;
  };
  let Z, G;
  const K = (Y) => {
    T(w.value) && (Z = Y, G = Ko({
      keyframes: [w.value, A(w.value)],
      velocity: tx(U, Y, w.value),
      // TODO: This should be passing * 1000
      damping: f,
      stiffness: d,
      restDelta: x,
      restSpeed: v
    }));
  };
  return K(0), {
    calculatedDuration: null,
    next: (Y) => {
      let ae = !1;
      return !G && Z === void 0 && (ae = !0, H(Y), K(Y)), Z !== void 0 && Y >= Z ? G.next(Y - Z) : (!ae && H(Y), w);
    }
  };
}
function eN(a, i, r) {
  const l = [], f = r || Ba.mix || I1, d = a.length - 1;
  for (let h = 0; h < d; h++) {
    let m = f(a[h], a[h + 1]);
    if (i) {
      const y = Array.isArray(i) ? i[h] || Ot : i;
      m = Zl(y, m);
    }
    l.push(m);
  }
  return l;
}
function jh(a, i, { clamp: r = !0, ease: l, mixer: f } = {}) {
  const d = a.length;
  if (ic(d === i.length), d === 1)
    return () => i[0];
  if (d === 2 && i[0] === i[1])
    return () => i[1];
  const h = a[0] === a[1];
  a[0] > a[d - 1] && (a = [...a].reverse(), i = [...i].reverse());
  const m = eN(i, l, f), y = m.length, x = (v) => {
    if (h && v < a[0])
      return i[0];
    let g = 0;
    if (y > 1)
      for (; g < a.length - 2 && !(v < a[g + 1]); g++)
        ;
    const w = /* @__PURE__ */ Ss(a[g], a[g + 1], v);
    return m[g](w);
  };
  return r ? (v) => x(Sn(a[0], a[d - 1], v)) : x;
}
function tN(a, i) {
  const r = a[a.length - 1];
  for (let l = 1; l <= i; l++) {
    const f = /* @__PURE__ */ Ss(0, i, l);
    a.push(He(r, 1, f));
  }
}
function nx(a) {
  const i = [0];
  return tN(i, a.length - 1), i;
}
function nN(a, i) {
  return a.map((r) => r * i);
}
function aN(a, i) {
  return a.map(() => i || G1).splice(0, a.length - 1);
}
function Rl({ duration: a = 300, keyframes: i, times: r, ease: l = "easeInOut" }) {
  const f = /* @__PURE__ */ hj(l) ? l.map(Ov) : Ov(l), d = {
    done: !1,
    value: i[0]
  }, h = nN(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    r && r.length === i.length ? r : nx(i),
    a
  ), m = jh(h, i, {
    ease: Array.isArray(f) ? f : aN(i, f)
  });
  return {
    calculatedDuration: a,
    next: (y) => (d.value = m(y), d.done = y >= a, d)
  };
}
const iN = (a) => a !== null;
function sc(a, { repeat: i, repeatType: r = "loop" }, l, f = 1) {
  const d = a.filter(iN), m = f < 0 || i && r !== "loop" && i % 2 === 1 ? 0 : d.length - 1;
  return !m || l === void 0 ? d[m] : l;
}
const sN = {
  decay: _d,
  inertia: _d,
  tween: Rl,
  keyframes: Rl,
  spring: Ko
};
function ax(a) {
  typeof a.type == "string" && (a.type = sN[a.type]);
}
class Nh {
  constructor() {
    this.updateFinished();
  }
  get finished() {
    return this._finished;
  }
  updateFinished() {
    this._finished = new Promise((i) => {
      this.resolve = i;
    });
  }
  notifyFinished() {
    this.resolve();
  }
  /**
   * Allows the animation to be awaited.
   *
   * @deprecated Use `finished` instead.
   */
  then(i, r) {
    return this.finished.then(i, r);
  }
}
const lN = (a) => a / 100;
class ql extends Nh {
  constructor(i) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: r } = this.options;
      r && r.updatedAt !== Nt.now() && this.tick(Nt.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = i, this.initAnimation(), this.play(), i.autoplay === !1 && this.pause();
  }
  initAnimation() {
    const { options: i } = this;
    ax(i);
    const { type: r = Rl, repeat: l = 0, repeatDelay: f = 0, repeatType: d, velocity: h = 0 } = i;
    let { keyframes: m } = i;
    const y = r || Rl;
    y !== Rl && typeof m[0] != "number" && (this.mixKeyframes = Zl(lN, I1(m[0], m[1])), m = [0, 100]);
    const x = y({ ...i, keyframes: m });
    d === "mirror" && (this.mirroredGenerator = y({
      ...i,
      keyframes: [...m].reverse(),
      velocity: -h
    })), x.calculatedDuration === null && (x.calculatedDuration = Th(x));
    const { calculatedDuration: v } = x;
    this.calculatedDuration = v, this.resolvedDuration = v + f, this.totalDuration = this.resolvedDuration * (l + 1) - f, this.generator = x;
  }
  updateTime(i) {
    const r = Math.round(i - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? this.currentTime = this.holdTime : this.currentTime = r;
  }
  tick(i, r = !1) {
    const { generator: l, totalDuration: f, mixKeyframes: d, mirroredGenerator: h, resolvedDuration: m, calculatedDuration: y } = this;
    if (this.startTime === null)
      return l.next(0);
    const { delay: x = 0, keyframes: v, repeat: g, repeatType: w, repeatDelay: T, type: A, onUpdate: N, finalKeyframe: C } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, i) : this.speed < 0 && (this.startTime = Math.min(i - f / this.speed, this.startTime)), r ? this.currentTime = i : this.updateTime(i);
    const V = this.currentTime - x * (this.playbackSpeed >= 0 ? 1 : -1), q = this.playbackSpeed >= 0 ? V < 0 : V > f;
    this.currentTime = Math.max(V, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = f);
    let U = this.currentTime, H = l;
    if (g) {
      const Y = Math.min(this.currentTime, f) / m;
      let ae = Math.floor(Y), Q = Y % 1;
      !Q && Y >= 1 && (Q = 1), Q === 1 && ae--, ae = Math.min(ae, g + 1), ae % 2 && (w === "reverse" ? (Q = 1 - Q, T && (Q -= T / m)) : w === "mirror" && (H = h)), U = Sn(0, 1, Q) * m;
    }
    let Z;
    q ? (this.delayState.value = v[0], Z = this.delayState) : Z = H.next(U), d && !q && (Z.value = d(Z.value));
    let { done: G } = Z;
    !q && y !== null && (G = this.playbackSpeed >= 0 ? this.currentTime >= f : this.currentTime <= 0);
    const K = this.holdTime === null && (this.state === "finished" || this.state === "running" && G);
    return K && A !== _d && (Z.value = sc(v, this.options, C, this.speed)), N && N(Z.value), K && this.finish(), Z;
  }
  /**
   * Allows the returned animation to be awaited or promise-chained. Currently
   * resolves when the animation finishes at all but in a future update could/should
   * reject if its cancels.
   */
  then(i, r) {
    return this.finished.then(i, r);
  }
  get duration() {
    return /* @__PURE__ */ nn(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: i = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ nn(i);
  }
  get time() {
    return /* @__PURE__ */ nn(this.currentTime);
  }
  set time(i) {
    i = /* @__PURE__ */ $t(i), this.currentTime = i, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = i : this.driver && (this.startTime = this.driver.now() - i / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = i, this.tick(i));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    const i = this.currentTime;
    if (i <= 0)
      return this.options.velocity || 0;
    if (this.generator.velocity)
      return this.generator.velocity(i);
    const r = this.generator.next(i).value;
    return tx((l) => this.generator.next(l).value, i, r);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(i) {
    const r = this.playbackSpeed !== i;
    r && this.driver && this.updateTime(Nt.now()), this.playbackSpeed = i, r && this.driver && (this.time = /* @__PURE__ */ nn(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: i = $j, startTime: r } = this.options;
    this.driver || (this.driver = i((f) => this.tick(f))), this.options.onPlay?.();
    const l = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = l) : this.holdTime !== null ? this.startTime = l - this.holdTime : this.startTime || (this.startTime = r ?? l), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(Nt.now()), this.holdTime = this.currentTime;
  }
  complete() {
    this.state !== "running" && this.play(), this.state = "finished", this.holdTime = null;
  }
  finish() {
    this.notifyFinished(), this.teardown(), this.state = "finished", this.options.onComplete?.();
  }
  cancel() {
    this.holdTime = null, this.startTime = 0, this.tick(0), this.teardown(), this.options.onCancel?.();
  }
  teardown() {
    this.state = "idle", this.stopDriver(), this.startTime = this.holdTime = null;
  }
  stopDriver() {
    this.driver && (this.driver.stop(), this.driver = void 0);
  }
  sample(i) {
    return this.startTime = 0, this.tick(i, !0);
  }
  attachTimeline(i) {
    return this.options.allowFlatten && (this.options.type = "keyframes", this.options.ease = "linear", this.initAnimation()), this.driver?.stop(), i.observe(this);
  }
}
function rN(a) {
  for (let i = 1; i < a.length; i++)
    a[i] ?? (a[i] = a[i - 1]);
}
const pi = (a) => a * 180 / Math.PI, Md = (a) => {
  const i = pi(Math.atan2(a[1], a[0]));
  return Cd(i);
}, oN = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (a) => (Math.abs(a[0]) + Math.abs(a[3])) / 2,
  rotate: Md,
  rotateZ: Md,
  skewX: (a) => pi(Math.atan(a[1])),
  skewY: (a) => pi(Math.atan(a[2])),
  skew: (a) => (Math.abs(a[1]) + Math.abs(a[2])) / 2
}, Cd = (a) => (a = a % 360, a < 0 && (a += 360), a), Hv = Md, qv = (a) => Math.sqrt(a[0] * a[0] + a[1] * a[1]), Yv = (a) => Math.sqrt(a[4] * a[4] + a[5] * a[5]), cN = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: qv,
  scaleY: Yv,
  scale: (a) => (qv(a) + Yv(a)) / 2,
  rotateX: (a) => Cd(pi(Math.atan2(a[6], a[5]))),
  rotateY: (a) => Cd(pi(Math.atan2(-a[2], a[0]))),
  rotateZ: Hv,
  rotate: Hv,
  skewX: (a) => pi(Math.atan(a[4])),
  skewY: (a) => pi(Math.atan(a[1])),
  skew: (a) => (Math.abs(a[1]) + Math.abs(a[4])) / 2
};
function zd(a) {
  return a.includes("scale") ? 1 : 0;
}
function Od(a, i) {
  if (!a || a === "none")
    return zd(i);
  const r = a.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let l, f;
  if (r)
    l = cN, f = r;
  else {
    const m = a.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    l = oN, f = m;
  }
  if (!f)
    return zd(i);
  const d = l[i], h = f[1].split(",").map(fN);
  return typeof d == "function" ? d(h) : h[d];
}
const uN = (a, i) => {
  const { transform: r = "none" } = getComputedStyle(a);
  return Od(r, i);
};
function fN(a) {
  return parseFloat(a.trim());
}
const Es = [
  "transformPerspective",
  "x",
  "y",
  "z",
  "translateX",
  "translateY",
  "translateZ",
  "scale",
  "scaleX",
  "scaleY",
  "rotate",
  "rotateX",
  "rotateY",
  "rotateZ",
  "skew",
  "skewX",
  "skewY"
], _s = /* @__PURE__ */ new Set([...Es, "pathRotation"]), Gv = (a) => a === As || a === te, dN = /* @__PURE__ */ new Set(["x", "y", "z"]), hN = Es.filter((a) => !dN.has(a));
function mN(a) {
  const i = [];
  return hN.forEach((r) => {
    const l = a.getValue(r);
    l !== void 0 && (i.push([r, l.get()]), l.set(r.startsWith("scale") ? 1 : 0));
  }), i;
}
const Ua = {
  // Dimensions
  width: ({ x: a }, { paddingLeft: i = "0", paddingRight: r = "0", boxSizing: l }) => {
    const f = a.max - a.min;
    return l === "border-box" ? f : f - parseFloat(i) - parseFloat(r);
  },
  height: ({ y: a }, { paddingTop: i = "0", paddingBottom: r = "0", boxSizing: l }) => {
    const f = a.max - a.min;
    return l === "border-box" ? f : f - parseFloat(i) - parseFloat(r);
  },
  top: (a, { top: i }) => parseFloat(i),
  left: (a, { left: i }) => parseFloat(i),
  bottom: ({ y: a }, { top: i }) => parseFloat(i) + (a.max - a.min),
  right: ({ x: a }, { left: i }) => parseFloat(i) + (a.max - a.min),
  // Transform
  x: (a, { transform: i }) => Od(i, "x"),
  y: (a, { transform: i }) => Od(i, "y")
};
Ua.translateX = Ua.x;
Ua.translateY = Ua.y;
const vi = /* @__PURE__ */ new Set();
let Rd = !1, Dd = !1, Vd = !1;
function ix() {
  if (Dd) {
    const a = Array.from(vi).filter((l) => l.needsMeasurement), i = new Set(a.map((l) => l.element)), r = /* @__PURE__ */ new Map();
    i.forEach((l) => {
      const f = mN(l);
      f.length && (r.set(l, f), l.render());
    }), a.forEach((l) => l.measureInitialState()), i.forEach((l) => {
      l.render();
      const f = r.get(l);
      f && f.forEach(([d, h]) => {
        l.getValue(d)?.set(h);
      });
    }), a.forEach((l) => l.measureEndState()), a.forEach((l) => {
      l.suspendedScrollY !== void 0 && window.scrollTo(0, l.suspendedScrollY);
    });
  }
  Dd = !1, Rd = !1, vi.forEach((a) => a.complete(Vd)), vi.clear();
}
function sx() {
  vi.forEach((a) => {
    a.readKeyframes(), a.needsMeasurement && (Dd = !0);
  });
}
function pN() {
  Vd = !0, sx(), ix(), Vd = !1;
}
class kh {
  constructor(i, r, l, f, d, h = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...i], this.onComplete = r, this.name = l, this.motionValue = f, this.element = d, this.isAsync = h;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (vi.add(this), Rd || (Rd = !0, ke.read(sx), ke.resolveKeyframes(ix))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: i, name: r, element: l, motionValue: f } = this;
    if (i[0] === null) {
      const d = f?.get(), h = i[i.length - 1];
      if (d !== void 0)
        i[0] = d;
      else if (l && r) {
        const m = l.readValue(r, h);
        m != null && (i[0] = m);
      }
      i[0] === void 0 && (i[0] = h), f && d === void 0 && f.set(i[0]);
    }
    rN(i);
  }
  setFinalKeyframe() {
  }
  measureInitialState() {
  }
  renderEndStyles() {
  }
  measureEndState() {
  }
  complete(i = !1) {
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, i), vi.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (vi.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const gN = (a) => a.startsWith("--");
function lx(a, i, r) {
  gN(i) ? a.style.setProperty(i, r) : a.style[i] = r;
}
const vN = {};
function Ah(a, i) {
  const r = /* @__PURE__ */ R1(a);
  return () => vN[i] ?? r();
}
const Eh = /* @__PURE__ */ Ah(() => window.ScrollTimeline !== void 0, "scrollTimeline"), rx = /* @__PURE__ */ Ah(() => window.ViewTimeline !== void 0, "viewTimeline"), ox = /* @__PURE__ */ Ah(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Ml = ([a, i, r, l]) => `cubic-bezier(${a}, ${i}, ${r}, ${l})`, Xv = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ Ml([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ Ml([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ Ml([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ Ml([0.33, 1.53, 0.69, 0.99])
};
function cx(a, i) {
  if (a)
    return typeof a == "function" ? ox() ? ex(a, i) : "ease-out" : /* @__PURE__ */ X1(a) ? Ml(a) : Array.isArray(a) ? a.map((r) => cx(r, i) || Xv.easeOut) : Xv[a];
}
function yN(a, i, r, { delay: l = 0, duration: f = 300, repeat: d = 0, repeatType: h = "loop", ease: m = "easeOut", times: y } = {}, x = void 0) {
  const v = {
    [i]: r
  };
  y && (v.offset = y);
  const g = cx(m, f);
  Array.isArray(g) && (v.easing = g);
  const w = {
    delay: l,
    duration: f,
    easing: Array.isArray(g) ? "linear" : g,
    fill: "both",
    iterations: d + 1,
    direction: h === "reverse" ? "alternate" : "normal"
  };
  return x && (w.pseudoElement = x), a.animate(v, w);
}
function ux(a) {
  return typeof a == "function" && "applyToOptions" in a;
}
function xN({ type: a, ...i }) {
  return ux(a) && ox() ? a.applyToOptions(i) : (i.duration ?? (i.duration = 300), i.ease ?? (i.ease = "easeOut"), i);
}
class fx extends Nh {
  constructor(i) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !i)
      return;
    const { element: r, name: l, keyframes: f, pseudoElement: d, allowFlatten: h = !1, finalKeyframe: m, onComplete: y } = i;
    this.isPseudoElement = !!d, this.allowFlatten = h, this.options = i, ic(typeof i.type != "string");
    const x = xN(i);
    this.animation = yN(r, l, f, x, d), x.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !d) {
        const v = sc(f, this.options, m, this.speed);
        this.updateMotionValue && this.updateMotionValue(v), lx(r, l, v), this.animation.cancel();
      }
      y?.(), this.notifyFinished();
    };
  }
  play() {
    this.isStopped || (this.manualStartTime = null, this.animation.play(), this.state === "finished" && this.updateFinished());
  }
  pause() {
    this.animation.pause();
  }
  complete() {
    this.animation.finish?.();
  }
  cancel() {
    try {
      this.animation.cancel();
    } catch {
    }
  }
  stop() {
    if (this.isStopped)
      return;
    this.isStopped = !0;
    const { state: i } = this;
    i === "idle" || i === "finished" || (this.updateMotionValue ? this.updateMotionValue() : this.commitStyles(), this.isPseudoElement || this.cancel());
  }
  /**
   * WAAPI doesn't natively have any interruption capabilities.
   *
   * In this method, we commit styles back to the DOM before cancelling
   * the animation.
   *
   * This is designed to be overridden by NativeAnimationExtended, which
   * will create a renderless JS animation and sample it twice to calculate
   * its current value, "previous" value, and therefore allow
   * Motion to also correctly calculate velocity for any subsequent animation
   * while deferring the commit until the next animation frame.
   */
  commitStyles() {
    const i = this.options?.element;
    !this.isPseudoElement && i?.isConnected && this.animation.commitStyles?.();
  }
  get duration() {
    const i = this.animation.effect?.getComputedTiming?.().duration || 0;
    return /* @__PURE__ */ nn(Number(i));
  }
  get iterationDuration() {
    const { delay: i = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ nn(i);
  }
  get time() {
    return /* @__PURE__ */ nn(Number(this.animation.currentTime) || 0);
  }
  set time(i) {
    const r = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ $t(i), r && this.animation.pause();
  }
  /**
   * The playback speed of the animation.
   * 1 = normal speed, 2 = double speed, 0.5 = half speed.
   */
  get speed() {
    return this.animation.playbackRate;
  }
  set speed(i) {
    i < 0 && (this.finishedTime = null), this.animation.playbackRate = i;
  }
  get state() {
    return this.finishedTime !== null ? "finished" : this.animation.playState;
  }
  get startTime() {
    return this.manualStartTime ?? Number(this.animation.startTime);
  }
  set startTime(i) {
    this.manualStartTime = this.animation.startTime = i;
  }
  /**
   * Attaches a timeline to the animation, for instance the `ScrollTimeline`.
   */
  attachTimeline({ timeline: i, rangeStart: r, rangeEnd: l, observe: f }) {
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, i && Eh() ? (this.animation.timeline = i, r && (this.animation.rangeStart = r), l && (this.animation.rangeEnd = l), Ot) : f(this);
  }
}
const dx = {
  anticipate: H1,
  backInOut: B1,
  circInOut: Y1
};
function bN(a) {
  return a in dx;
}
function wN(a) {
  typeof a.ease == "string" && bN(a.ease) && (a.ease = dx[a.ease]);
}
const sd = 10;
class SN extends fx {
  constructor(i) {
    wN(i), ax(i), super(i), i.startTime !== void 0 && i.autoplay !== !1 && (this.startTime = i.startTime), this.options = i;
  }
  /**
   * WAAPI doesn't natively have any interruption capabilities.
   *
   * Rather than read committed styles back out of the DOM, we can
   * create a renderless JS animation and sample it twice to calculate
   * its current value, "previous" value, and therefore allow
   * Motion to calculate velocity for any subsequent animation.
   */
  updateMotionValue(i) {
    const { motionValue: r, onUpdate: l, onComplete: f, element: d, ...h } = this.options;
    if (!r)
      return;
    if (i !== void 0) {
      r.set(i);
      return;
    }
    const m = new ql({
      ...h,
      autoplay: !1
    }), y = Math.max(sd, Nt.now() - this.startTime), x = Sn(0, sd, y - sd), v = m.sample(y).value, { name: g } = this.options;
    d && g && lx(d, g, v), r.setWithVelocity(m.sample(Math.max(0, y - x)).value, v, x), m.stop();
  }
}
const $v = (a, i) => i === "zIndex" ? !1 : !!(typeof a == "number" || Array.isArray(a) || typeof a == "string" && // It's animatable if we have a string
(xn.test(a) || a === "0") && // And it contains numbers and/or colors
!a.startsWith("url("));
function TN(a) {
  const i = a[0];
  if (a.length === 1)
    return !0;
  for (let r = 0; r < a.length; r++)
    if (a[r] !== i)
      return !0;
}
function jN(a, i, r, l) {
  const f = a[0];
  if (f === null)
    return !1;
  if (i === "display" || i === "visibility")
    return !0;
  const d = a[a.length - 1], h = $v(f, i), m = $v(d, i);
  return !h || !m ? !1 : TN(a) || (r === "spring" || ux(r)) && l;
}
function Ud(a) {
  a.duration = 0, a.type = "keyframes";
}
const hx = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), NN = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function kN(a) {
  for (let i = 0; i < a.length; i++)
    if (typeof a[i] == "string" && NN.test(a[i]))
      return !0;
  return !1;
}
const AN = /* @__PURE__ */ new Set([
  "color",
  "backgroundColor",
  "outlineColor",
  "fill",
  "stroke",
  "borderColor",
  "borderTopColor",
  "borderRightColor",
  "borderBottomColor",
  "borderLeftColor"
]), EN = /* @__PURE__ */ R1(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function _N(a) {
  const { motionValue: i, name: r, repeatDelay: l, repeatType: f, damping: d, type: h, keyframes: m } = a, y = i?.owner?.current;
  if (!(y instanceof HTMLElement) && !(y instanceof SVGElement))
    return !1;
  const { onUpdate: x, transformTemplate: v } = i.owner.getProps();
  return EN() && r && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (hx.has(r) || AN.has(r) && kN(m)) && (r !== "transform" || !v) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !x && !l && f !== "mirror" && d !== 0 && h !== "inertia";
}
const MN = 40;
class CN extends Nh {
  constructor({ autoplay: i = !0, delay: r = 0, type: l = "keyframes", repeat: f = 0, repeatDelay: d = 0, repeatType: h = "loop", keyframes: m, name: y, motionValue: x, element: v, ...g }) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Nt.now();
    const w = {
      autoplay: i,
      delay: r,
      type: l,
      repeat: f,
      repeatDelay: d,
      repeatType: h,
      name: y,
      motionValue: x,
      element: v,
      ...g
    }, T = v?.KeyframeResolver || kh;
    this.keyframeResolver = new T(m, (A, N, C) => this.onKeyframesResolved(A, N, w, !C), y, x, v), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(i, r, l, f) {
    this.keyframeResolver = void 0;
    const { name: d, type: h, velocity: m, delay: y, isHandoff: x, onUpdate: v } = l;
    this.resolvedAt = Nt.now();
    let g = !0;
    jN(i, d, h, m) || (g = !1, (Ba.instantAnimations || !y) && v?.(sc(i, l, r)), i[0] = i[i.length - 1], Ud(l), l.repeat = 0);
    const T = {
      startTime: f ? this.resolvedAt ? this.resolvedAt - this.createdAt > MN ? this.resolvedAt : this.createdAt : this.createdAt : void 0,
      finalKeyframe: r,
      ...l,
      keyframes: i
    }, A = g && !x && _N(T), N = T.motionValue?.owner?.current;
    let C;
    if (A)
      try {
        C = new SN({
          ...T,
          element: N
        });
      } catch {
        C = new ql(T);
      }
    else
      C = new ql(T);
    C.finished.then(() => {
      this.notifyFinished();
    }).catch(Ot), this.pendingTimeline && (this.stopTimeline = C.attachTimeline(this.pendingTimeline), this.pendingTimeline = void 0), this._animation = C;
  }
  get finished() {
    return this._animation ? this.animation.finished : this._finished;
  }
  then(i, r) {
    return this.finished.finally(i).then(() => {
    });
  }
  get animation() {
    return this._animation || (this.keyframeResolver?.resume(), pN()), this._animation;
  }
  get duration() {
    return this.animation.duration;
  }
  get iterationDuration() {
    return this.animation.iterationDuration;
  }
  get time() {
    return this.animation.time;
  }
  set time(i) {
    this.animation.time = i;
  }
  get speed() {
    return this.animation.speed;
  }
  get state() {
    return this.animation.state;
  }
  set speed(i) {
    this.animation.speed = i;
  }
  get startTime() {
    return this.animation.startTime;
  }
  attachTimeline(i) {
    return this._animation ? this.stopTimeline = this.animation.attachTimeline(i) : this.pendingTimeline = i, () => this.stop();
  }
  play() {
    this.animation.play();
  }
  pause() {
    this.animation.pause();
  }
  complete() {
    this.animation.complete();
  }
  cancel() {
    this._animation && this.animation.cancel(), this.keyframeResolver?.cancel();
  }
}
function mx(a, i, r, l = 0, f = 1) {
  const d = Array.from(a).sort((x, v) => x.sortNodePosition(v)).indexOf(i), h = a.size, m = (h - 1) * l;
  return typeof r == "function" ? r(d, h) : f === 1 ? d * l : m - d * l;
}
const Zv = 30, zN = (a) => !isNaN(parseFloat(a)), Dl = {
  current: void 0
};
class ON {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(i, r = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (l) => {
      const f = Nt.now();
      if (this.updatedAt !== f && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(l), this.current !== this.prev && (this.events.change?.notify(this.current), this.dependents))
        for (const d of this.dependents)
          d.dirty();
    }, this.hasAnimated = !1, this.setCurrent(i), this.owner = r.owner;
  }
  setCurrent(i) {
    this.current = i, this.updatedAt = Nt.now(), this.canTrackVelocity === null && i !== void 0 && (this.canTrackVelocity = zN(this.current));
  }
  setPrevFrameValue(i = this.current) {
    this.prevFrameValue = i, this.prevUpdatedAt = this.updatedAt;
  }
  /**
   * Adds a function that will be notified when the `MotionValue` is updated.
   *
   * It returns a function that, when called, will cancel the subscription.
   *
   * When calling `onChange` inside a React component, it should be wrapped with the
   * `useEffect` hook. As it returns an unsubscribe function, this should be returned
   * from the `useEffect` function to ensure you don't add duplicate subscribers..
   *
   * ```jsx
   * export const MyComponent = () => {
   *   const x = useMotionValue(0)
   *   const y = useMotionValue(0)
   *   const opacity = useMotionValue(1)
   *
   *   useEffect(() => {
   *     function updateOpacity() {
   *       const maxXY = Math.max(x.get(), y.get())
   *       const newOpacity = transform(maxXY, [0, 100], [1, 0])
   *       opacity.set(newOpacity)
   *     }
   *
   *     const unsubscribeX = x.on("change", updateOpacity)
   *     const unsubscribeY = y.on("change", updateOpacity)
   *
   *     return () => {
   *       unsubscribeX()
   *       unsubscribeY()
   *     }
   *   }, [])
   *
   *   return <motion.div style={{ x }} />
   * }
   * ```
   *
   * @param subscriber - A function that receives the latest value.
   * @returns A function that, when called, will cancel this subscription.
   *
   * @deprecated
   */
  onChange(i) {
    return this.on("change", i);
  }
  on(i, r) {
    this.events[i] || (this.events[i] = new ph());
    const l = this.events[i].add(r);
    return i === "change" ? () => {
      l(), ke.read(() => {
        this.events.change.getSize() || this.stop();
      });
    } : l;
  }
  clearListeners() {
    for (const i in this.events)
      this.events[i].clear();
  }
  /**
   * Attaches a passive effect to the `MotionValue`.
   */
  attach(i, r) {
    this.passiveEffect = i, this.stopPassiveEffect = r;
  }
  /**
   * Sets the state of the `MotionValue`.
   *
   * @remarks
   *
   * ```jsx
   * const x = useMotionValue(0)
   * x.set(10)
   * ```
   *
   * @param latest - Latest value to set.
   * @param render - Whether to notify render subscribers. Defaults to `true`
   *
   * @public
   */
  set(i) {
    this.passiveEffect ? this.passiveEffect(i, this.updateAndNotify) : this.updateAndNotify(i);
  }
  setWithVelocity(i, r, l) {
    this.set(r), this.prev = void 0, this.prevFrameValue = i, this.prevUpdatedAt = this.updatedAt - l;
  }
  /**
   * Set the state of the `MotionValue`, stopping any active animations,
   * effects, and resets velocity to `0`.
   */
  jump(i, r = !0) {
    this.updateAndNotify(i), this.prev = i, this.prevUpdatedAt = this.prevFrameValue = void 0, r && this.stop(), this.stopPassiveEffect && this.stopPassiveEffect();
  }
  dirty() {
    this.events.change?.notify(this.current);
  }
  addDependent(i) {
    this.dependents || (this.dependents = /* @__PURE__ */ new Set()), this.dependents.add(i);
  }
  removeDependent(i) {
    this.dependents && this.dependents.delete(i);
  }
  /**
   * Returns the latest state of `MotionValue`
   *
   * @returns - The latest state of `MotionValue`
   *
   * @public
   */
  get() {
    return Dl.current && Dl.current.push(this), this.current;
  }
  /**
   * @public
   */
  getPrevious() {
    return this.prev;
  }
  /**
   * Returns the latest velocity of `MotionValue`
   *
   * @returns - The latest velocity of `MotionValue`. Returns `0` if the state is non-numerical.
   *
   * @public
   */
  getVelocity() {
    const i = Nt.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || i - this.updatedAt > Zv)
      return 0;
    const r = Math.min(this.updatedAt - this.prevUpdatedAt, Zv);
    return /* @__PURE__ */ gh(parseFloat(this.current) - parseFloat(this.prevFrameValue), r);
  }
  /**
   * Registers a new animation to control this `MotionValue`. Only one
   * animation can drive a `MotionValue` at one time.
   *
   * ```jsx
   * value.start()
   * ```
   *
   * @param animation - A function that starts the provided animation
   */
  start(i) {
    return this.stop(), new Promise((r) => {
      this.hasAnimated = !0, this.animation = i(r), this.events.animationStart && this.events.animationStart.notify();
    }).then(() => {
      this.events.animationComplete && this.events.animationComplete.notify(), this.clearAnimation();
    });
  }
  /**
   * Stop the currently active animation.
   *
   * @public
   */
  stop() {
    this.animation && (this.animation.stop(), this.events.animationCancel && this.events.animationCancel.notify()), this.clearAnimation();
  }
  /**
   * Returns `true` if this value is currently animating.
   *
   * @public
   */
  isAnimating() {
    return !!this.animation;
  }
  clearAnimation() {
    delete this.animation;
  }
  /**
   * Destroy and clean up subscribers to this `MotionValue`.
   *
   * The `MotionValue` hooks like `useMotionValue` and `useTransform` automatically
   * handle the lifecycle of the returned `MotionValue`, so this method is only necessary if you've manually
   * created a `MotionValue` via the `motionValue` function.
   *
   * @public
   */
  destroy() {
    this.dependents?.clear(), this.events.destroy?.notify(), this.clearListeners(), this.stop(), this.stopPassiveEffect && this.stopPassiveEffect();
  }
}
function yn(a, i) {
  return new ON(a, i);
}
function px(a, i) {
  if (a?.inherit && i) {
    const { inherit: r, ...l } = a;
    return { ...i, ...l };
  }
  return a;
}
function _h(a, i) {
  const r = a?.[i] ?? a?.default ?? a;
  return r !== a ? px(r, a) : r;
}
const RN = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, DN = (a) => ({
  type: "spring",
  stiffness: 550,
  damping: a === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), VN = {
  type: "keyframes",
  duration: 0.8
}, UN = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, LN = (a, { keyframes: i }) => i.length > 2 ? VN : _s.has(a) ? a.startsWith("scale") ? DN(i[1]) : RN : UN, BN = /* @__PURE__ */ new Set([
  "when",
  "delay",
  "delayChildren",
  "staggerChildren",
  "staggerDirection",
  "repeat",
  "repeatType",
  "repeatDelay",
  "from",
  "elapsed"
]);
function HN(a) {
  for (const i in a)
    if (!BN.has(i))
      return !0;
  return !1;
}
const Mh = (a, i, r, l = {}, f, d) => (h) => {
  const m = _h(l, a) || {}, y = m.delay || l.delay || 0;
  let { elapsed: x = 0 } = l;
  x = x - /* @__PURE__ */ $t(y);
  const v = {
    keyframes: Array.isArray(r) ? r : [null, r],
    ease: "easeOut",
    velocity: i.getVelocity(),
    ...m,
    delay: -x,
    onUpdate: (w) => {
      i.set(w), m.onUpdate && m.onUpdate(w);
    },
    onComplete: () => {
      h(), m.onComplete && m.onComplete();
    },
    name: a,
    motionValue: i,
    element: d ? void 0 : f
  };
  HN(m) || Object.assign(v, LN(a, v)), v.duration && (v.duration = /* @__PURE__ */ $t(v.duration)), v.repeatDelay && (v.repeatDelay = /* @__PURE__ */ $t(v.repeatDelay)), v.from !== void 0 && (v.keyframes[0] = v.from);
  let g = !1;
  if ((v.type === !1 || v.duration === 0 && !v.repeatDelay) && (Ud(v), v.delay === 0 && (g = !0)), (Ba.instantAnimations || Ba.skipAnimations || f?.shouldSkipAnimations || m.skipAnimations) && (g = !0, Ud(v), v.delay = 0), v.allowFlatten = !m.type && !m.ease, g && !d && i.get() !== void 0) {
    const w = sc(v.keyframes, m);
    if (w !== void 0) {
      ke.update(() => {
        v.onUpdate(w), v.onComplete();
      });
      return;
    }
  }
  return m.isSync ? new ql(v) : new CN(v);
}, qN = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function YN(a) {
  const i = qN.exec(a);
  if (!i)
    return [,];
  const [, r, l, f] = i;
  return [`--${r ?? l}`, f];
}
function gx(a, i, r = 1) {
  const [l, f] = YN(a);
  if (!l)
    return;
  const d = window.getComputedStyle(i).getPropertyValue(l);
  if (d) {
    const h = d.trim();
    return C1(h) ? parseFloat(h) : h;
  }
  return xh(f) ? gx(f, i, r + 1) : f;
}
function Kv(a) {
  const i = [{}, {}];
  return a?.values.forEach((r, l) => {
    i[0][l] = r.get(), i[1][l] = r.getVelocity();
  }), i;
}
function Ch(a, i, r, l) {
  if (typeof i == "function") {
    const [f, d] = Kv(l);
    i = i(r !== void 0 ? r : a.custom, f, d);
  }
  if (typeof i == "string" && (i = a.variants && a.variants[i]), typeof i == "function") {
    const [f, d] = Kv(l);
    i = i(r !== void 0 ? r : a.custom, f, d);
  }
  return i;
}
function yi(a, i, r) {
  const l = a.getProps();
  return Ch(l, i, r !== void 0 ? r : l.custom, a);
}
const vx = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Es
]), Ld = (a) => Array.isArray(a);
function GN(a, i, r) {
  a.hasValue(i) ? a.getValue(i).set(r) : a.addValue(i, yn(r));
}
function XN(a) {
  return Ld(a) ? a[a.length - 1] || 0 : a;
}
function $N(a, i) {
  const r = yi(a, i);
  let { transitionEnd: l = {}, transition: f = {}, ...d } = r || {};
  d = { ...d, ...l };
  for (const h in d) {
    const m = XN(d[h]);
    GN(a, h, m);
  }
}
const it = (a) => !!(a && a.getVelocity);
function ZN(a) {
  return !!(it(a) && a.add);
}
function Bd(a, i) {
  const r = a.getValue("willChange");
  if (ZN(r))
    return r.add(i);
  if (!r && Ba.WillChange) {
    const l = new Ba.WillChange("auto");
    a.addValue("willChange", l), l.add(i);
  }
}
function zh(a) {
  return a.replace(/([A-Z])/g, (i) => `-${i.toLowerCase()}`);
}
const KN = "framerAppearId", yx = "data-" + zh(KN);
function xx(a) {
  return a.props[yx];
}
function QN({ protectedKeys: a, needsAnimating: i }, r) {
  const l = a.hasOwnProperty(r) && i[r] !== !0;
  return i[r] = !1, l;
}
function bx(a, i, { delay: r = 0, transitionOverride: l, type: f } = {}) {
  let { transition: d, transitionEnd: h, ...m } = i;
  const y = a.getDefaultTransition();
  d = d ? px(d, y) : y;
  const x = d?.reduceMotion, v = d?.skipAnimations;
  l && (d = l);
  const g = [], w = f && a.animationState && a.animationState.getState()[f], T = d?.path;
  T && T.animateVisualElement(a, m, d, r, g);
  for (const A in m) {
    const N = a.getValue(A, a.latestValues[A] ?? null), C = m[A];
    if (C === void 0 || w && QN(w, A))
      continue;
    const V = {
      delay: r,
      ..._h(d || {}, A)
    };
    v && (V.skipAnimations = !0);
    const q = N.get();
    if (q !== void 0 && !N.isAnimating() && !Array.isArray(C) && C === q && !V.velocity) {
      ke.update(() => N.set(C));
      continue;
    }
    let U = !1;
    if (window.MotionHandoffAnimation) {
      const G = xx(a);
      if (G) {
        const K = window.MotionHandoffAnimation(G, A, ke);
        K !== null && (V.startTime = K, U = !0);
      }
    }
    Bd(a, A);
    const H = x ?? a.shouldReduceMotion;
    N.start(Mh(A, N, C, H && vx.has(A) ? { type: !1 } : V, a, U));
    const Z = N.animation;
    Z && g.push(Z);
  }
  if (h) {
    const A = () => ke.update(() => {
      h && $N(a, h);
    });
    g.length ? Promise.all(g).then(A) : A();
  }
  return g;
}
function Hd(a, i, r = {}) {
  const l = yi(a, i, r.type === "exit" ? a.presenceContext?.custom : void 0);
  let { transition: f = a.getDefaultTransition() || {} } = l || {};
  r.transitionOverride && (f = r.transitionOverride);
  const d = l ? () => Promise.all(bx(a, l, r)) : () => Promise.resolve(), h = a.variantChildren && a.variantChildren.size ? (y = 0) => {
    const { delayChildren: x = 0, staggerChildren: v, staggerDirection: g } = f;
    return PN(a, i, y, x, v, g, r);
  } : () => Promise.resolve(), { when: m } = f;
  if (m) {
    const [y, x] = m === "beforeChildren" ? [d, h] : [h, d];
    return y().then(() => x());
  } else
    return Promise.all([d(), h(r.delay)]);
}
function PN(a, i, r = 0, l = 0, f = 0, d = 1, h) {
  const m = [];
  for (const y of a.variantChildren)
    y.notify("AnimationStart", i), m.push(Hd(y, i, {
      ...h,
      delay: r + (typeof l == "function" ? 0 : l) + mx(a.variantChildren, y, l, f, d)
    }).then(() => y.notify("AnimationComplete", i)));
  return Promise.all(m);
}
function JN(a, i, r = {}) {
  a.notify("AnimationStart", i);
  let l;
  if (Array.isArray(i)) {
    const f = i.map((d) => Hd(a, d, r));
    l = Promise.all(f);
  } else if (typeof i == "string")
    l = Hd(a, i, r);
  else {
    const f = typeof i == "function" ? yi(a, i, r.custom) : i;
    l = Promise.all(bx(a, f, r));
  }
  return l.then(() => {
    a.notify("AnimationComplete", i);
  });
}
const FN = {
  test: (a) => a === "auto",
  parse: (a) => a
}, wx = (a) => (i) => i.test(a), Sx = [As, te, Bn, ia, kj, Nj, FN], Qv = (a) => Sx.find(wx(a));
function WN(a) {
  return typeof a == "number" ? a === 0 : a !== null ? a === "none" || a === "0" || O1(a) : !0;
}
const IN = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function e3(a) {
  const [i, r] = a.slice(0, -1).split("(");
  if (i === "drop-shadow")
    return a;
  const [l] = r.match(bh) || [];
  if (!l)
    return a;
  const f = r.replace(l, "");
  let d = IN.has(i) ? 1 : 0;
  return l !== r && (d *= 100), i + "(" + d + f + ")";
}
const t3 = /\b([a-z-]*)\(.*?\)/gu, qd = {
  ...xn,
  getAnimatableNone: (a) => {
    const i = a.match(t3);
    return i ? i.map(e3).join(" ") : a;
  }
}, Yd = {
  ...xn,
  getAnimatableNone: (a) => {
    const i = xn.parse(a);
    return xn.createTransformer(a)(i.map((l) => typeof l == "number" ? 0 : typeof l == "object" ? { ...l, alpha: 1 } : l));
  }
}, Pv = {
  ...As,
  transform: Math.round
}, n3 = {
  rotate: ia,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: ia,
  rotateX: ia,
  rotateY: ia,
  rotateZ: ia,
  scale: _o,
  scaleX: _o,
  scaleY: _o,
  scaleZ: _o,
  skew: ia,
  skewX: ia,
  skewY: ia,
  distance: te,
  translateX: te,
  translateY: te,
  translateZ: te,
  x: te,
  y: te,
  z: te,
  perspective: te,
  transformPerspective: te,
  opacity: Hl,
  originX: Dv,
  originY: Dv,
  originZ: te
}, Qo = {
  // Border props
  borderWidth: te,
  borderTopWidth: te,
  borderRightWidth: te,
  borderBottomWidth: te,
  borderLeftWidth: te,
  borderRadius: te,
  borderTopLeftRadius: te,
  borderTopRightRadius: te,
  borderBottomRightRadius: te,
  borderBottomLeftRadius: te,
  // Positioning props
  width: te,
  maxWidth: te,
  height: te,
  maxHeight: te,
  top: te,
  right: te,
  bottom: te,
  left: te,
  inset: te,
  insetBlock: te,
  insetBlockStart: te,
  insetBlockEnd: te,
  insetInline: te,
  insetInlineStart: te,
  insetInlineEnd: te,
  // Spacing props
  padding: te,
  paddingTop: te,
  paddingRight: te,
  paddingBottom: te,
  paddingLeft: te,
  paddingBlock: te,
  paddingBlockStart: te,
  paddingBlockEnd: te,
  paddingInline: te,
  paddingInlineStart: te,
  paddingInlineEnd: te,
  margin: te,
  marginTop: te,
  marginRight: te,
  marginBottom: te,
  marginLeft: te,
  marginBlock: te,
  marginBlockStart: te,
  marginBlockEnd: te,
  marginInline: te,
  marginInlineStart: te,
  marginInlineEnd: te,
  // Typography
  fontSize: te,
  // Misc
  backgroundPositionX: te,
  backgroundPositionY: te,
  ...n3,
  zIndex: Pv,
  // SVG
  fillOpacity: Hl,
  strokeOpacity: Hl,
  numOctaves: Pv
}, a3 = {
  ...Qo,
  // Color props
  color: tt,
  backgroundColor: tt,
  outlineColor: tt,
  fill: tt,
  stroke: tt,
  // Border props
  borderColor: tt,
  borderTopColor: tt,
  borderRightColor: tt,
  borderBottomColor: tt,
  borderLeftColor: tt,
  filter: qd,
  WebkitFilter: qd,
  mask: Yd,
  WebkitMask: Yd
}, Tx = (a) => a3[a], i3 = /* @__PURE__ */ new Set([qd, Yd]);
function jx(a, i) {
  let r = Tx(a);
  return i3.has(r) || (r = xn), r.getAnimatableNone ? r.getAnimatableNone(i) : void 0;
}
const s3 = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function l3(a, i, r) {
  let l = 0, f;
  for (; l < a.length && !f; ) {
    const d = a[l];
    typeof d == "string" && !s3.has(d) && Ts(d).values.length && (f = a[l]), l++;
  }
  if (f && r)
    for (const d of i)
      a[d] = jx(r, f);
}
class r3 extends kh {
  constructor(i, r, l, f, d) {
    super(i, r, l, f, d, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: i, element: r, name: l } = this;
    if (!r || !r.current)
      return;
    super.readKeyframes();
    for (let v = 0; v < i.length; v++) {
      let g = i[v];
      if (typeof g == "string" && (g = g.trim(), xh(g))) {
        const w = gx(g, r.current);
        w !== void 0 && (i[v] = w), v === i.length - 1 && (this.finalKeyframe = g);
      }
    }
    if (this.resolveNoneKeyframes(), !vx.has(l) || i.length !== 2)
      return;
    const [f, d] = i, h = Qv(f), m = Qv(d), y = Rv(f), x = Rv(d);
    if (y !== x && Ua[l]) {
      this.needsMeasurement = !0;
      return;
    }
    if (h !== m)
      if (Gv(h) && Gv(m))
        for (let v = 0; v < i.length; v++) {
          const g = i[v];
          typeof g == "string" && (i[v] = parseFloat(g));
        }
      else Ua[l] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: i, name: r } = this, l = [];
    for (let f = 0; f < i.length; f++)
      (i[f] === null || WN(i[f])) && l.push(f);
    l.length && l3(i, l, r);
  }
  measureInitialState() {
    const { element: i, unresolvedKeyframes: r, name: l } = this;
    if (!i || !i.current)
      return;
    l === "height" && (this.suspendedScrollY = window.pageYOffset), this.measuredOrigin = Ua[l](i.measureViewportBox(), window.getComputedStyle(i.current)), r[0] = this.measuredOrigin;
    const f = r[r.length - 1];
    f !== void 0 && i.getValue(l, f).jump(f, !1);
  }
  measureEndState() {
    const { element: i, name: r, unresolvedKeyframes: l } = this;
    if (!i || !i.current)
      return;
    const f = i.getValue(r);
    f && f.jump(this.measuredOrigin, !1);
    const d = l.length - 1, h = l[d];
    l[d] = Ua[r](i.measureViewportBox(), window.getComputedStyle(i.current)), h !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = h), this.removedTransforms?.length && this.removedTransforms.forEach(([m, y]) => {
      i.getValue(m).set(y);
    }), this.resolveNoneKeyframes();
  }
}
const Oh = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
];
function Nx(a, i, r) {
  if (a == null)
    return [];
  if (a instanceof EventTarget)
    return [a];
  if (typeof a == "string") {
    const f = document.querySelectorAll(a);
    return f ? Array.from(f) : [];
  }
  return Array.from(a).filter((l) => l != null);
}
const Gd = (a, i) => i && typeof a == "number" ? i.transform(a) : a;
function Vl(a) {
  return z1(a) && "offsetHeight" in a && !("ownerSVGElement" in a);
}
const { schedule: js, cancel: kx } = /* @__PURE__ */ $1(queueMicrotask, !1), gn = {
  x: !1,
  y: !1
};
function Ax() {
  return gn.x || gn.y;
}
function o3(a) {
  return a === "x" || a === "y" ? gn[a] ? null : (gn[a] = !0, () => {
    gn[a] = !1;
  }) : gn.x || gn.y ? null : (gn.x = gn.y = !0, () => {
    gn.x = gn.y = !1;
  });
}
function Ex(a, i) {
  const r = Nx(a), l = new AbortController(), f = {
    passive: !0,
    ...i,
    signal: l.signal
  };
  return [r, f, () => l.abort()];
}
function c3(a) {
  return !(a.pointerType === "touch" || Ax());
}
function u3(a, i, r = {}) {
  const [l, f, d] = Ex(a, r);
  return l.forEach((h) => {
    let m = !1, y = !1, x;
    const v = () => {
      h.removeEventListener("pointerleave", A);
    }, g = (C) => {
      x && (x(C), x = void 0), v();
    }, w = (C) => {
      m = !1, window.removeEventListener("pointerup", w), window.removeEventListener("pointercancel", w), y && (y = !1, g(C));
    }, T = () => {
      m = !0, window.addEventListener("pointerup", w, f), window.addEventListener("pointercancel", w, f);
    }, A = (C) => {
      if (C.pointerType !== "touch") {
        if (m) {
          y = !0;
          return;
        }
        g(C);
      }
    }, N = (C) => {
      if (!c3(C))
        return;
      y = !1;
      const V = i(h, C);
      typeof V == "function" && (x = V, h.addEventListener("pointerleave", A, f));
    };
    h.addEventListener("pointerenter", N, f), h.addEventListener("pointerdown", T, f);
  }), d;
}
const _x = (a, i) => i ? a === i ? !0 : _x(a, i.parentElement) : !1, Rh = (a) => a.pointerType === "mouse" ? typeof a.button != "number" || a.button <= 0 : a.isPrimary !== !1, f3 = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function d3(a) {
  return f3.has(a.tagName) || a.isContentEditable === !0;
}
const h3 = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function m3(a) {
  return h3.has(a.tagName) || a.isContentEditable === !0;
}
const Uo = /* @__PURE__ */ new WeakSet();
function Jv(a) {
  return (i) => {
    i.key === "Enter" && a(i);
  };
}
function ld(a, i) {
  a.dispatchEvent(new PointerEvent("pointer" + i, { isPrimary: !0, bubbles: !0 }));
}
const p3 = (a, i) => {
  const r = a.currentTarget;
  if (!r)
    return;
  const l = Jv(() => {
    if (Uo.has(r))
      return;
    ld(r, "down");
    const f = Jv(() => {
      ld(r, "up");
    }), d = () => ld(r, "cancel");
    r.addEventListener("keyup", f, i), r.addEventListener("blur", d, i);
  });
  r.addEventListener("keydown", l, i), r.addEventListener("blur", () => r.removeEventListener("keydown", l), i);
};
function Fv(a) {
  return Rh(a) && !Ax();
}
const Wv = /* @__PURE__ */ new WeakSet();
function g3(a, i, r = {}) {
  const [l, f, d] = Ex(a, r), h = (m) => {
    const y = m.currentTarget;
    if (!Fv(m) || Wv.has(m))
      return;
    Uo.add(y), r.stopPropagation && Wv.add(m);
    const x = i(y, m), v = { ...f, capture: !0 }, g = (A, N) => {
      window.removeEventListener("pointerup", w, v), window.removeEventListener("pointercancel", T, v), Uo.has(y) && Uo.delete(y), Fv(A) && typeof x == "function" && x(A, { success: N });
    }, w = (A) => {
      g(A, y === window || y === document || r.useGlobalTarget || _x(y, A.target));
    }, T = (A) => {
      g(A, !1);
    };
    window.addEventListener("pointerup", w, v), window.addEventListener("pointercancel", T, v);
  };
  return l.forEach((m) => {
    (r.useGlobalTarget ? window : m).addEventListener("pointerdown", h, f), Vl(m) && (m.addEventListener("focus", (x) => p3(x, f)), !d3(m) && !m.hasAttribute("tabindex") && (m.tabIndex = 0));
  }), d;
}
function Dh(a) {
  return z1(a) && "ownerSVGElement" in a;
}
const Lo = /* @__PURE__ */ new WeakMap();
let Bo;
const Mx = (a, i, r) => (l, f) => f && f[0] ? f[0][a + "Size"] : Dh(l) && "getBBox" in l ? l.getBBox()[i] : l[r], v3 = /* @__PURE__ */ Mx("inline", "width", "offsetWidth"), y3 = /* @__PURE__ */ Mx("block", "height", "offsetHeight");
function x3({ target: a, borderBoxSize: i }) {
  Lo.get(a)?.forEach((r) => {
    r(a, {
      get width() {
        return v3(a, i);
      },
      get height() {
        return y3(a, i);
      }
    });
  });
}
function b3(a) {
  a.forEach(x3);
}
function w3() {
  typeof ResizeObserver > "u" || (Bo = new ResizeObserver(b3));
}
function S3(a, i) {
  Bo || w3();
  const r = Nx(a);
  return r.forEach((l) => {
    let f = Lo.get(l);
    f || (f = /* @__PURE__ */ new Set(), Lo.set(l, f)), f.add(i), Bo?.observe(l);
  }), () => {
    r.forEach((l) => {
      const f = Lo.get(l);
      f?.delete(i), f?.size || Bo?.unobserve(l);
    });
  };
}
const Ho = /* @__PURE__ */ new Set();
let vs;
function T3() {
  vs = () => {
    const a = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Ho.forEach((i) => i(a));
  }, window.addEventListener("resize", vs);
}
function j3(a) {
  return Ho.add(a), vs || T3(), () => {
    Ho.delete(a), !Ho.size && typeof vs == "function" && (window.removeEventListener("resize", vs), vs = void 0);
  };
}
function Xd(a, i) {
  return typeof a == "function" ? j3(a) : S3(a, i);
}
function Cx(a, i) {
  let r;
  const l = () => {
    const { currentTime: f } = i, h = (f === null ? 0 : f.value) / 100;
    r !== h && a(h), r = h;
  };
  return ke.preUpdate(l, !0), () => sn(l);
}
function N3(a) {
  return Dh(a) && a.tagName === "svg";
}
function k3(...a) {
  const i = !Array.isArray(a[0]), r = i ? 0 : -1, l = a[0 + r], f = a[1 + r], d = a[2 + r], h = a[3 + r], m = jh(f, d, h);
  return i ? m(l) : m;
}
function A3(a, i, r = {}) {
  const l = a.get();
  let f = null, d = l, h;
  const m = typeof l == "string" ? l.replace(/[\d.-]/g, "") : void 0, y = () => {
    f && (f.stop(), f = null), a.animation = void 0;
  }, x = () => {
    const g = Iv(a.get()), w = Iv(d);
    if (g === w) {
      y();
      return;
    }
    const T = f ? f.getGeneratorVelocity() : a.getVelocity();
    y(), f = new ql({
      keyframes: [g, w],
      velocity: T,
      // Default to spring if no type specified (matches useSpring behavior)
      type: "spring",
      restDelta: 1e-3,
      restSpeed: 0.01,
      ...r,
      onUpdate: h
    });
  }, v = () => {
    x(), a.animation = f ?? void 0, a.events.animationStart?.notify(), f?.then(() => {
      a.animation = void 0, a.events.animationComplete?.notify();
    });
  };
  if (a.attach((g, w) => {
    d = g, h = (T) => w(rd(T, m)), ke.postRender(v);
  }, y), it(i)) {
    let g = r.skipInitialAnimation === !0;
    const w = i.on("change", (A) => {
      g ? (g = !1, a.jump(rd(A, m), !1)) : a.set(rd(A, m));
    }), T = a.on("destroy", w);
    return () => {
      w(), T();
    };
  }
  return y;
}
function rd(a, i) {
  return i ? a + i : a;
}
function Iv(a) {
  return typeof a == "number" ? a : parseFloat(a);
}
const E3 = [...Sx, tt, xn], _3 = (a) => E3.find(wx(a)), ey = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), ys = () => ({
  x: ey(),
  y: ey()
}), ty = () => ({ min: 0, max: 0 }), at = () => ({
  x: ty(),
  y: ty()
}), M3 = /* @__PURE__ */ new WeakMap();
function lc(a) {
  return a !== null && typeof a == "object" && typeof a.start == "function";
}
function Yl(a) {
  return typeof a == "string" || Array.isArray(a);
}
const Vh = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Uh = ["initial", ...Vh];
function rc(a) {
  return lc(a.animate) || Uh.some((i) => Yl(a[i]));
}
function zx(a) {
  return !!(rc(a) || a.variants);
}
function C3(a, i, r) {
  for (const l in i) {
    const f = i[l], d = r[l];
    if (it(f))
      a.addValue(l, f);
    else if (it(d))
      a.addValue(l, yn(f, { owner: a }));
    else if (d !== f)
      if (a.hasValue(l)) {
        const h = a.getValue(l);
        h.liveStyle === !0 ? h.jump(f) : h.hasAnimated || h.set(f);
      } else {
        const h = a.getStaticValue(l);
        a.addValue(l, yn(h !== void 0 ? h : f, { owner: a }));
      }
  }
  for (const l in r)
    i[l] === void 0 && a.removeValue(l);
  return i;
}
const $d = { current: null }, Ox = { current: !1 }, z3 = typeof window < "u";
function O3() {
  if (Ox.current = !0, !!z3)
    if (window.matchMedia) {
      const a = window.matchMedia("(prefers-reduced-motion)"), i = () => $d.current = a.matches;
      a.addEventListener("change", i), i();
    } else
      $d.current = !1;
}
const ny = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Po = {};
function Rx(a) {
  Po = a;
}
function R3() {
  return Po;
}
class D3 {
  /**
   * This method takes React props and returns found MotionValues. For example, HTML
   * MotionValues will be found within the style prop, whereas for Three.js within attribute arrays.
   *
   * This isn't an abstract method as it needs calling in the constructor, but it is
   * intended to be one.
   */
  scrapeMotionValuesFromProps(i, r, l) {
    return {};
  }
  constructor({ parent: i, props: r, presenceContext: l, reducedMotionConfig: f, skipAnimations: d, blockInitialAnimation: h, visualState: m }, y = {}) {
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = kh, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const T = Nt.now();
      this.renderScheduledAt < T && (this.renderScheduledAt = T, ke.render(this.render, !1, !0));
    };
    const { latestValues: x, renderState: v } = m;
    this.latestValues = x, this.baseTarget = { ...x }, this.initialValues = r.initial ? { ...x } : {}, this.renderState = v, this.parent = i, this.props = r, this.presenceContext = l, this.depth = i ? i.depth + 1 : 0, this.reducedMotionConfig = f, this.skipAnimationsConfig = d, this.options = y, this.blockInitialAnimation = !!h, this.isControllingVariants = rc(r), this.isVariantNode = zx(r), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(i && i.current);
    const { willChange: g, ...w } = this.scrapeMotionValuesFromProps(r, {}, this);
    for (const T in w) {
      const A = w[T];
      x[T] !== void 0 && it(A) && A.set(x[T]);
    }
  }
  mount(i) {
    if (this.hasBeenMounted)
      for (const r in this.initialValues)
        this.values.get(r)?.jump(this.initialValues[r]), this.latestValues[r] = this.initialValues[r];
    this.current = i, M3.set(i, this), this.projection && !this.projection.instance && this.projection.mount(i), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((r, l) => this.bindToMotionValue(l, r)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Ox.current || O3(), this.shouldReduceMotion = $d.current), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), sn(this.notifyUpdate), sn(this.render), this.valueSubscriptions.forEach((i) => i()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
    for (const i in this.events)
      this.events[i].clear();
    for (const i in this.features) {
      const r = this.features[i];
      r && (r.unmount(), r.isMounted = !1);
    }
    this.current = null;
  }
  addChild(i) {
    this.children.add(i), this.enteringChildren ?? (this.enteringChildren = /* @__PURE__ */ new Set()), this.enteringChildren.add(i);
  }
  removeChild(i) {
    this.children.delete(i), this.enteringChildren && this.enteringChildren.delete(i);
  }
  bindToMotionValue(i, r) {
    if (this.valueSubscriptions.has(i) && this.valueSubscriptions.get(i)(), r.accelerate && hx.has(i) && this.current instanceof HTMLElement) {
      const { factory: h, keyframes: m, times: y, ease: x, duration: v } = r.accelerate, g = new fx({
        element: this.current,
        name: i,
        keyframes: m,
        times: y,
        ease: x,
        duration: /* @__PURE__ */ $t(v)
      }), w = h(g);
      this.valueSubscriptions.set(i, () => {
        w(), g.cancel();
      });
      return;
    }
    const l = _s.has(i);
    l && this.onBindTransform && this.onBindTransform();
    const f = r.on("change", (h) => {
      this.latestValues[i] = h, this.props.onUpdate && ke.preRender(this.notifyUpdate), l && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
    });
    let d;
    typeof window < "u" && window.MotionCheckAppearSync && (d = window.MotionCheckAppearSync(this, i, r)), this.valueSubscriptions.set(i, () => {
      f(), d && d();
    });
  }
  sortNodePosition(i) {
    return !this.current || !this.sortInstanceNodePosition || this.type !== i.type ? 0 : this.sortInstanceNodePosition(this.current, i.current);
  }
  updateFeatures() {
    let i = "animation";
    for (i in Po) {
      const r = Po[i];
      if (!r)
        continue;
      const { isEnabled: l, Feature: f } = r;
      if (!this.features[i] && f && l(this.props) && (this.features[i] = new f(this)), this.features[i]) {
        const d = this.features[i];
        d.isMounted ? d.update() : (d.mount(), d.isMounted = !0);
      }
    }
  }
  triggerBuild() {
    this.build(this.renderState, this.latestValues, this.props);
  }
  /**
   * Measure the current viewport box with or without transforms.
   * Only measures axis-aligned boxes, rotate and skew must be manually
   * removed with a re-render to work.
   */
  measureViewportBox() {
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : at();
  }
  getStaticValue(i) {
    return this.latestValues[i];
  }
  setStaticValue(i, r) {
    this.latestValues[i] = r;
  }
  /**
   * Update the provided props. Ensure any newly-added motion values are
   * added to our map, old ones removed, and listeners updated.
   */
  update(i, r) {
    (i.transformTemplate || this.props.transformTemplate) && this.scheduleRender(), this.prevProps = this.props, this.props = i, this.prevPresenceContext = this.presenceContext, this.presenceContext = r;
    for (let l = 0; l < ny.length; l++) {
      const f = ny[l];
      this.propEventSubscriptions[f] && (this.propEventSubscriptions[f](), delete this.propEventSubscriptions[f]);
      const d = "on" + f, h = i[d];
      h && (this.propEventSubscriptions[f] = this.on(f, h));
    }
    this.prevMotionValues = C3(this, this.scrapeMotionValuesFromProps(i, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
  }
  getProps() {
    return this.props;
  }
  /**
   * Returns the variant definition with a given name.
   */
  getVariant(i) {
    return this.props.variants ? this.props.variants[i] : void 0;
  }
  /**
   * Returns the defined default transition on this component.
   */
  getDefaultTransition() {
    return this.props.transition;
  }
  getTransformPagePoint() {
    return this.props.transformPagePoint;
  }
  getClosestVariantNode() {
    return this.isVariantNode ? this : this.parent ? this.parent.getClosestVariantNode() : void 0;
  }
  /**
   * Add a child visual element to our set of children.
   */
  addVariantChild(i) {
    const r = this.getClosestVariantNode();
    if (r)
      return r.variantChildren && r.variantChildren.add(i), () => r.variantChildren.delete(i);
  }
  /**
   * Add a motion value and bind it to this visual element.
   */
  addValue(i, r) {
    const l = this.values.get(i);
    r !== l && (l && this.removeValue(i), this.bindToMotionValue(i, r), this.values.set(i, r), this.latestValues[i] = r.get());
  }
  /**
   * Remove a motion value and unbind any active subscriptions.
   */
  removeValue(i) {
    this.values.delete(i);
    const r = this.valueSubscriptions.get(i);
    r && (r(), this.valueSubscriptions.delete(i)), delete this.latestValues[i], this.removeValueFromRenderState(i, this.renderState);
  }
  /**
   * Check whether we have a motion value for this key
   */
  hasValue(i) {
    return this.values.has(i);
  }
  getValue(i, r) {
    if (this.props.values && this.props.values[i])
      return this.props.values[i];
    let l = this.values.get(i);
    return l === void 0 && r !== void 0 && (l = yn(r === null ? void 0 : r, { owner: this }), this.addValue(i, l)), l;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(i, r) {
    let l = this.latestValues[i] !== void 0 || !this.current ? this.latestValues[i] : this.getBaseTargetFromProps(this.props, i) ?? this.readValueFromInstance(this.current, i, this.options);
    return l != null && (typeof l == "string" && (C1(l) || O1(l)) ? l = parseFloat(l) : !_3(l) && xn.test(r) && (l = jx(i, r)), this.setBaseTarget(i, it(l) ? l.get() : l)), it(l) ? l.get() : l;
  }
  /**
   * Set the base target to later animate back to. This is currently
   * only hydrated on creation and when we first read a value.
   */
  setBaseTarget(i, r) {
    this.baseTarget[i] = r;
  }
  /**
   * Find the base target for a value thats been removed from all animation
   * props.
   */
  getBaseTarget(i) {
    const { initial: r } = this.props;
    let l;
    if (typeof r == "string" || typeof r == "object") {
      const d = Ch(this.props, r, this.presenceContext?.custom);
      d && (l = d[i]);
    }
    if (r && l !== void 0)
      return l;
    const f = this.getBaseTargetFromProps(this.props, i);
    return f !== void 0 && !it(f) ? f : this.initialValues[i] !== void 0 && l === void 0 ? void 0 : this.baseTarget[i];
  }
  on(i, r) {
    return this.events[i] || (this.events[i] = new ph()), this.events[i].add(r);
  }
  notify(i, ...r) {
    this.events[i] && this.events[i].notify(...r);
  }
  scheduleRenderMicrotask() {
    js.render(this.render);
  }
}
class Dx extends D3 {
  constructor() {
    super(...arguments), this.KeyframeResolver = r3;
  }
  sortInstanceNodePosition(i, r) {
    return i.compareDocumentPosition(r) & 2 ? 1 : -1;
  }
  getBaseTargetFromProps(i, r) {
    const l = i.style;
    return l ? l[r] : void 0;
  }
  removeValueFromRenderState(i, { vars: r, style: l }) {
    delete r[i], delete l[i];
  }
  handleChildMotionValue() {
    this.childSubscription && (this.childSubscription(), delete this.childSubscription);
    const { children: i } = this.props;
    it(i) && (this.childSubscription = i.on("change", (r) => {
      this.current && (this.current.textContent = `${r}`);
    }));
  }
}
class Ya {
  constructor(i) {
    this.isMounted = !1, this.node = i;
  }
  update() {
  }
}
function Vx({ top: a, left: i, right: r, bottom: l }) {
  return {
    x: { min: i, max: r },
    y: { min: a, max: l }
  };
}
function V3({ x: a, y: i }) {
  return { top: i.min, right: a.max, bottom: i.max, left: a.min };
}
function U3(a, i) {
  if (!i)
    return a;
  const r = i({ x: a.left, y: a.top }), l = i({ x: a.right, y: a.bottom });
  return {
    top: r.y,
    left: r.x,
    bottom: l.y,
    right: l.x
  };
}
function od(a) {
  return a === void 0 || a === 1;
}
function Zd({ scale: a, scaleX: i, scaleY: r }) {
  return !od(a) || !od(i) || !od(r);
}
function hi(a) {
  return Zd(a) || Ux(a) || a.z || a.rotate || a.rotateX || a.rotateY || a.skewX || a.skewY;
}
function Ux(a) {
  return ay(a.x) || ay(a.y);
}
function ay(a) {
  return a && a !== "0%";
}
function Jo(a, i, r) {
  const l = a - r, f = i * l;
  return r + f;
}
function iy(a, i, r, l, f) {
  return f !== void 0 && (a = Jo(a, f, l)), Jo(a, r, l) + i;
}
function Kd(a, i = 0, r = 1, l, f) {
  a.min = iy(a.min, i, r, l, f), a.max = iy(a.max, i, r, l, f);
}
function Lx(a, { x: i, y: r }) {
  Kd(a.x, i.translate, i.scale, i.originPoint), Kd(a.y, r.translate, r.scale, r.originPoint);
}
const sy = 0.999999999999, ly = 1.0000000000001;
function L3(a, i, r, l = !1) {
  const f = r.length;
  if (!f)
    return;
  i.x = i.y = 1;
  let d, h;
  for (let m = 0; m < f; m++) {
    d = r[m], h = d.projectionDelta;
    const { visualElement: y } = d.options;
    y && y.props.style && y.props.style.display === "contents" || (l && d.options.layoutScroll && d.scroll && d !== d.root && (Ln(a.x, -d.scroll.offset.x), Ln(a.y, -d.scroll.offset.y)), h && (i.x *= h.x.scale, i.y *= h.y.scale, Lx(a, h)), l && hi(d.latestValues) && qo(a, d.latestValues, d.layout?.layoutBox));
  }
  i.x < ly && i.x > sy && (i.x = 1), i.y < ly && i.y > sy && (i.y = 1);
}
function Ln(a, i) {
  a.min += i, a.max += i;
}
function ry(a, i, r, l, f = 0.5) {
  const d = He(a.min, a.max, f);
  Kd(a, i, r, d, l);
}
function oy(a, i) {
  return typeof a == "string" ? parseFloat(a) / 100 * (i.max - i.min) : a;
}
function qo(a, i, r) {
  const l = r ?? a;
  ry(a.x, oy(i.x, l.x), i.scaleX, i.scale, i.originX), ry(a.y, oy(i.y, l.y), i.scaleY, i.scale, i.originY);
}
function Bx(a, i) {
  return Vx(U3(a.getBoundingClientRect(), i));
}
function B3(a, i, r) {
  const l = Bx(a, r), { scroll: f } = i;
  return f && (Ln(l.x, f.offset.x), Ln(l.y, f.offset.y)), l;
}
const H3 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, q3 = Es.length;
function Y3(a, i, r) {
  let l = "", f = !0;
  for (let h = 0; h < q3; h++) {
    const m = Es[h], y = a[m];
    if (y === void 0)
      continue;
    let x = !0;
    if (typeof y == "number")
      x = y === (m.startsWith("scale") ? 1 : 0);
    else {
      const v = parseFloat(y);
      x = m.startsWith("scale") ? v === 1 : v === 0;
    }
    if (!x || r) {
      const v = Gd(y, Qo[m]);
      if (!x) {
        f = !1;
        const g = H3[m] || m;
        l += `${g}(${v}) `;
      }
      r && (i[m] = v);
    }
  }
  const d = a.pathRotation;
  return d && (f = !1, l += `rotate(${Gd(d, Qo.pathRotation)}) `), l = l.trim(), r ? l = r(i, f ? "" : l) : f && (l = "none"), l;
}
function Lh(a, i, r) {
  const { style: l, vars: f, transformOrigin: d } = a;
  let h = !1, m = !1;
  for (const y in i) {
    const x = i[y];
    if (_s.has(y)) {
      h = !0;
      continue;
    } else if (K1(y)) {
      f[y] = x;
      continue;
    } else {
      const v = Gd(x, Qo[y]);
      y.startsWith("origin") ? (m = !0, d[y] = v) : l[y] = v;
    }
  }
  if (i.transform || (h || r ? l.transform = Y3(i, a.transform, r) : l.transform && (l.transform = "none")), m) {
    const { originX: y = "50%", originY: x = "50%", originZ: v = 0 } = d;
    l.transformOrigin = `${y} ${x} ${v}`;
  }
}
function Hx(a, { style: i, vars: r }, l, f) {
  const d = a.style;
  let h;
  for (h in i)
    d[h] = i[h];
  f?.applyProjectionStyles(d, l);
  for (h in r)
    d.setProperty(h, r[h]);
}
function cy(a, i) {
  return i.max === i.min ? 0 : a / (i.max - i.min) * 100;
}
const El = {
  correct: (a, i) => {
    if (!i.target)
      return a;
    if (typeof a == "string")
      if (te.test(a))
        a = parseFloat(a);
      else
        return a;
    const r = cy(a, i.target.x), l = cy(a, i.target.y);
    return `${r}% ${l}%`;
  }
}, G3 = {
  correct: (a, { treeScale: i, projectionDelta: r }) => {
    const l = a, f = xn.parse(a);
    if (f.length > 5)
      return l;
    const d = xn.createTransformer(a), h = typeof f[0] != "number" ? 1 : 0, m = r.x.scale * i.x, y = r.y.scale * i.y;
    f[0 + h] /= m, f[1 + h] /= y;
    const x = He(m, y, 0.5);
    return typeof f[2 + h] == "number" && (f[2 + h] /= x), typeof f[3 + h] == "number" && (f[3 + h] /= x), d(f);
  }
}, Qd = {
  borderRadius: {
    ...El,
    applyTo: [...Oh]
  },
  borderTopLeftRadius: El,
  borderTopRightRadius: El,
  borderBottomLeftRadius: El,
  borderBottomRightRadius: El,
  boxShadow: G3
};
function qx(a, { layout: i, layoutId: r }) {
  return _s.has(a) || a.startsWith("origin") || (i || r !== void 0) && (!!Qd[a] || a === "opacity");
}
function Bh(a, i, r) {
  const l = a.style, f = i?.style, d = {};
  if (!l)
    return d;
  for (const h in l)
    (it(l[h]) || f && it(f[h]) || qx(h, a) || r?.getValue(h)?.liveStyle !== void 0) && (d[h] = l[h]);
  return d;
}
function X3(a) {
  return window.getComputedStyle(a);
}
class $3 extends Dx {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Hx;
  }
  mount(i) {
    ic(!!i.style), super.mount(i);
  }
  readValueFromInstance(i, r) {
    if (_s.has(r))
      return this.projection?.isProjecting ? zd(r) : uN(i, r);
    {
      const l = X3(i), f = (K1(r) ? l.getPropertyValue(r) : l[r]) || 0;
      return typeof f == "string" ? f.trim() : f;
    }
  }
  measureInstanceViewportBox(i, { transformPagePoint: r }) {
    return Bx(i, r);
  }
  build(i, r, l) {
    Lh(i, r, l.transformTemplate);
  }
  scrapeMotionValuesFromProps(i, r, l) {
    return Bh(i, r, l);
  }
}
const Z3 = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, K3 = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Q3(a, i, r = 1, l = 0, f = !0) {
  a.pathLength = 1;
  const d = f ? Z3 : K3;
  a[d.offset] = `${-l}`, a[d.array] = `${i} ${r}`;
}
const P3 = [
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Yx(a, {
  attrX: i,
  attrY: r,
  attrScale: l,
  pathLength: f,
  pathSpacing: d = 1,
  pathOffset: h = 0,
  // This is object creation, which we try to avoid per-frame.
  ...m
}, y, x, v) {
  if (Lh(a, m, x), y) {
    a.style.viewBox && (a.attrs.viewBox = a.style.viewBox);
    return;
  }
  a.attrs = a.style, a.style = {};
  const { attrs: g, style: w } = a;
  g.transform && (w.transform = g.transform, delete g.transform), (w.transform || g.transformOrigin) && (w.transformOrigin = g.transformOrigin ?? "50% 50%", delete g.transformOrigin), w.transform && (w.transformBox = v?.transformBox ?? "fill-box", delete g.transformBox);
  for (const T of P3)
    g[T] !== void 0 && (w[T] = g[T], delete g[T]);
  i !== void 0 && (g.x = i), r !== void 0 && (g.y = r), l !== void 0 && (g.scale = l), f !== void 0 && Q3(g, f, d, h, !1);
}
const Gx = /* @__PURE__ */ new Set([
  "baseFrequency",
  "diffuseConstant",
  "kernelMatrix",
  "kernelUnitLength",
  "keySplines",
  "keyTimes",
  "limitingConeAngle",
  "markerHeight",
  "markerWidth",
  "numOctaves",
  "targetX",
  "targetY",
  "surfaceScale",
  "specularConstant",
  "specularExponent",
  "stdDeviation",
  "tableValues",
  "viewBox",
  "gradientTransform",
  "pathLength",
  "startOffset",
  "textLength",
  "lengthAdjust"
]), Xx = (a) => typeof a == "string" && a.toLowerCase() === "svg";
function J3(a, i, r, l) {
  Hx(a, i, void 0, l);
  for (const f in i.attrs)
    a.setAttribute(Gx.has(f) ? f : zh(f), i.attrs[f]);
}
function $x(a, i, r) {
  const l = Bh(a, i, r);
  for (const f in a)
    if (it(a[f]) || it(i[f])) {
      const d = Es.indexOf(f) !== -1 ? "attr" + f.charAt(0).toUpperCase() + f.substring(1) : f;
      l[d] = a[f];
    }
  return l;
}
class F3 extends Dx {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = at;
  }
  getBaseTargetFromProps(i, r) {
    return i[r];
  }
  readValueFromInstance(i, r) {
    if (_s.has(r)) {
      const l = Tx(r);
      return l && l.default || 0;
    }
    return r = Gx.has(r) ? r : zh(r), i.getAttribute(r);
  }
  scrapeMotionValuesFromProps(i, r, l) {
    return $x(i, r, l);
  }
  build(i, r, l) {
    Yx(i, r, this.isSVGTag, l.transformTemplate, l.style);
  }
  renderInstance(i, r, l, f) {
    J3(i, r, l, f);
  }
  mount(i) {
    this.isSVGTag = Xx(i.tagName), super.mount(i);
  }
}
const W3 = Uh.length;
function Zx(a) {
  if (!a)
    return;
  if (!a.isControllingVariants) {
    const r = a.parent ? Zx(a.parent) || {} : {};
    return a.props.initial !== void 0 && (r.initial = a.props.initial), r;
  }
  const i = {};
  for (let r = 0; r < W3; r++) {
    const l = Uh[r], f = a.props[l];
    (Yl(f) || f === !1) && (i[l] = f);
  }
  return i;
}
function Kx(a, i) {
  if (!Array.isArray(i))
    return !1;
  const r = i.length;
  if (r !== a.length)
    return !1;
  for (let l = 0; l < r; l++)
    if (i[l] !== a[l])
      return !1;
  return !0;
}
const I3 = [...Vh].reverse(), e5 = Vh.length;
function t5(a) {
  return (i) => Promise.all(i.map(({ animation: r, options: l }) => JN(a, r, l)));
}
function n5(a) {
  let i = t5(a), r = uy(), l = !0, f = !1;
  const d = (x) => (v, g) => {
    const w = yi(a, g, x === "exit" ? a.presenceContext?.custom : void 0);
    if (w) {
      const { transition: T, transitionEnd: A, ...N } = w;
      v = { ...v, ...N, ...A };
    }
    return v;
  };
  function h(x) {
    i = x(a);
  }
  function m(x) {
    const { props: v } = a, g = Zx(a.parent) || {}, w = [], T = /* @__PURE__ */ new Set();
    let A = {}, N = 1 / 0;
    for (let V = 0; V < e5; V++) {
      const q = I3[V], U = r[q], H = v[q] !== void 0 ? v[q] : g[q], Z = Yl(H), G = q === x ? U.isActive : null;
      G === !1 && (N = V);
      let K = H === g[q] && H !== v[q] && Z;
      if (K && (l || f) && a.manuallyAnimateOnMount && (K = !1), U.protectedKeys = { ...A }, // If it isn't active and hasn't *just* been set as inactive
      !U.isActive && G === null || // If we didn't and don't have any defined prop for this animation type
      !H && !U.prevProp || // Or if the prop doesn't define an animation
      lc(H) || typeof H == "boolean")
        continue;
      if (q === "exit" && U.isActive && G !== !0) {
        U.prevResolvedValues && (A = {
          ...A,
          ...U.prevResolvedValues
        });
        continue;
      }
      const Y = a5(U.prevProp, H);
      let ae = Y || // If we're making this variant active, we want to always make it active
      q === x && U.isActive && !K && Z || // If we removed a higher-priority variant (i is in reverse order)
      V > N && Z, Q = !1;
      const ce = Array.isArray(H) ? H : [H];
      let $ = ce.reduce(d(q), {});
      G === !1 && ($ = {});
      const { prevResolvedValues: Le = {} } = U, me = {
        ...Le,
        ...$
      }, Ae = (I) => {
        ae = !0, T.has(I) && (Q = !0, T.delete(I)), U.needsAnimating[I] = !0;
        const pe = a.getValue(I);
        pe && (pe.liveStyle = !1);
      };
      for (const I in me) {
        const pe = $[I], xe = Le[I];
        if (A.hasOwnProperty(I))
          continue;
        let F = !1;
        Ld(pe) && Ld(xe) ? F = !Kx(pe, xe) || Y : F = pe !== xe, F ? pe != null ? Ae(I) : T.add(I) : pe !== void 0 && T.has(I) ? Ae(I) : U.protectedKeys[I] = !0;
      }
      U.prevProp = H, U.prevResolvedValues = $, U.isActive && (A = { ...A, ...$ }), (l || f) && a.blockInitialAnimation && (ae = !1);
      const P = K && Y;
      ae && (!P || Q) && w.push(...ce.map((I) => {
        const pe = { type: q };
        if (typeof I == "string" && (l || f) && !P && a.manuallyAnimateOnMount && a.parent) {
          const { parent: xe } = a, F = yi(xe, I);
          if (xe.enteringChildren && F) {
            const { delayChildren: ut } = F.transition || {};
            pe.delay = mx(xe.enteringChildren, a, ut);
          }
        }
        return {
          animation: I,
          options: pe
        };
      }));
    }
    if (T.size) {
      const V = {};
      if (typeof v.initial != "boolean") {
        const q = yi(a, Array.isArray(v.initial) ? v.initial[0] : v.initial);
        q && q.transition && (V.transition = q.transition);
      }
      T.forEach((q) => {
        const U = a.getBaseTarget(q), H = a.getValue(q);
        H && (H.liveStyle = !0), V[q] = U ?? null;
      }), w.push({ animation: V });
    }
    let C = !!w.length;
    return l && (v.initial === !1 || v.initial === v.animate) && !a.manuallyAnimateOnMount && (C = !1), l = !1, f = !1, C ? i(w) : Promise.resolve();
  }
  function y(x, v) {
    if (r[x].isActive === v)
      return Promise.resolve();
    a.variantChildren?.forEach((w) => w.animationState?.setActive(x, v)), r[x].isActive = v;
    const g = m(x);
    for (const w in r)
      r[w].protectedKeys = {};
    return g;
  }
  return {
    animateChanges: m,
    setActive: y,
    setAnimateFunction: h,
    getState: () => r,
    reset: () => {
      r = uy(), f = !0;
    }
  };
}
function a5(a, i) {
  return typeof i == "string" ? i !== a : Array.isArray(i) ? !Kx(i, a) : !1;
}
function di(a = !1) {
  return {
    isActive: a,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function uy() {
  return {
    animate: di(!0),
    whileInView: di(),
    whileHover: di(),
    whileTap: di(),
    whileDrag: di(),
    whileFocus: di(),
    exit: di()
  };
}
function Pd(a, i) {
  a.min = i.min, a.max = i.max;
}
function hn(a, i) {
  Pd(a.x, i.x), Pd(a.y, i.y);
}
function fy(a, i) {
  a.translate = i.translate, a.scale = i.scale, a.originPoint = i.originPoint, a.origin = i.origin;
}
const Qx = 1e-4, i5 = 1 - Qx, s5 = 1 + Qx, Px = 0.01, l5 = 0 - Px, r5 = 0 + Px;
function kt(a) {
  return a.max - a.min;
}
function o5(a, i, r) {
  return Math.abs(a - i) <= r;
}
function dy(a, i, r, l = 0.5) {
  a.origin = l, a.originPoint = He(i.min, i.max, a.origin), a.scale = kt(r) / kt(i), a.translate = He(r.min, r.max, a.origin) - a.originPoint, (a.scale >= i5 && a.scale <= s5 || isNaN(a.scale)) && (a.scale = 1), (a.translate >= l5 && a.translate <= r5 || isNaN(a.translate)) && (a.translate = 0);
}
function Ul(a, i, r, l) {
  dy(a.x, i.x, r.x, l ? l.originX : void 0), dy(a.y, i.y, r.y, l ? l.originY : void 0);
}
function hy(a, i, r, l = 0) {
  const f = l ? He(r.min, r.max, l) : r.min;
  a.min = f + i.min, a.max = a.min + kt(i);
}
function c5(a, i, r, l) {
  hy(a.x, i.x, r.x, l?.x), hy(a.y, i.y, r.y, l?.y);
}
function my(a, i, r, l = 0) {
  const f = l ? He(r.min, r.max, l) : r.min;
  a.min = i.min - f, a.max = a.min + kt(i);
}
function Fo(a, i, r, l) {
  my(a.x, i.x, r.x, l?.x), my(a.y, i.y, r.y, l?.y);
}
function py(a, i, r, l, f) {
  return a -= i, a = Jo(a, 1 / r, l), f !== void 0 && (a = Jo(a, 1 / f, l)), a;
}
function u5(a, i = 0, r = 1, l = 0.5, f, d = a, h = a) {
  if (Bn.test(i) && (i = parseFloat(i), i = He(h.min, h.max, i / 100) - h.min), typeof i != "number")
    return;
  let m = He(d.min, d.max, l);
  a === d && (m -= i), a.min = py(a.min, i, r, m, f), a.max = py(a.max, i, r, m, f);
}
function gy(a, i, [r, l, f], d, h) {
  u5(a, i[r], i[l], i[f], i.scale, d, h);
}
const f5 = ["x", "scaleX", "originX"], d5 = ["y", "scaleY", "originY"];
function vy(a, i, r, l) {
  gy(a.x, i, f5, r ? r.x : void 0, l ? l.x : void 0), gy(a.y, i, d5, r ? r.y : void 0, l ? l.y : void 0);
}
function yy(a) {
  return a.translate === 0 && a.scale === 1;
}
function Jx(a) {
  return yy(a.x) && yy(a.y);
}
function xy(a, i) {
  return a.min === i.min && a.max === i.max;
}
function h5(a, i) {
  return xy(a.x, i.x) && xy(a.y, i.y);
}
function by(a, i) {
  return Math.round(a.min) === Math.round(i.min) && Math.round(a.max) === Math.round(i.max);
}
function Fx(a, i) {
  return by(a.x, i.x) && by(a.y, i.y);
}
function wy(a) {
  return kt(a.x) / kt(a.y);
}
function Sy(a, i) {
  return a.translate === i.translate && a.scale === i.scale && a.originPoint === i.originPoint;
}
function Un(a) {
  return [a("x"), a("y")];
}
function m5(a, i, r) {
  let l = "";
  const f = a.x.translate / i.x, d = a.y.translate / i.y, h = r?.z || 0;
  if ((f || d || h) && (l = `translate3d(${f}px, ${d}px, ${h}px) `), (i.x !== 1 || i.y !== 1) && (l += `scale(${1 / i.x}, ${1 / i.y}) `), r) {
    const { transformPerspective: x, rotate: v, pathRotation: g, rotateX: w, rotateY: T, skewX: A, skewY: N } = r;
    x && (l = `perspective(${x}px) ${l}`), v && (l += `rotate(${v}deg) `), g && (l += `rotate(${g}deg) `), w && (l += `rotateX(${w}deg) `), T && (l += `rotateY(${T}deg) `), A && (l += `skewX(${A}deg) `), N && (l += `skewY(${N}deg) `);
  }
  const m = a.x.scale * i.x, y = a.y.scale * i.y;
  return (m !== 1 || y !== 1) && (l += `scale(${m}, ${y})`), l || "none";
}
const p5 = Oh.length, Ty = (a) => typeof a == "string" ? parseFloat(a) : a, jy = (a) => typeof a == "number" || te.test(a);
function g5(a, i, r, l, f, d) {
  f ? (a.opacity = He(0, r.opacity ?? 1, v5(l)), a.opacityExit = He(i.opacity ?? 1, 0, y5(l))) : d && (a.opacity = He(i.opacity ?? 1, r.opacity ?? 1, l));
  for (let h = 0; h < p5; h++) {
    const m = Oh[h];
    let y = Ny(i, m), x = Ny(r, m);
    if (y === void 0 && x === void 0)
      continue;
    y || (y = 0), x || (x = 0), y === 0 || x === 0 || jy(y) === jy(x) ? (a[m] = Math.max(He(Ty(y), Ty(x), l), 0), (Bn.test(x) || Bn.test(y)) && (a[m] += "%")) : a[m] = x;
  }
  (i.rotate || r.rotate) && (a.rotate = He(i.rotate || 0, r.rotate || 0, l));
}
function Ny(a, i) {
  return a[i] !== void 0 ? a[i] : a.borderRadius;
}
const v5 = /* @__PURE__ */ Wx(0, 0.5, q1), y5 = /* @__PURE__ */ Wx(0.5, 0.95, Ot);
function Wx(a, i, r) {
  return (l) => l < a ? 0 : l > i ? 1 : r(/* @__PURE__ */ Ss(a, i, l));
}
function x5(a, i, r) {
  const l = it(a) ? a : yn(a);
  return l.start(Mh("", l, i, r)), l.animation;
}
function Gl(a, i, r, l = { passive: !0 }) {
  return a.addEventListener(i, r, l), () => a.removeEventListener(i, r, l);
}
const b5 = (a, i) => a.depth - i.depth;
class w5 {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(i) {
    mh(this.children, i), this.isDirty = !0;
  }
  remove(i) {
    Xo(this.children, i), this.isDirty = !0;
  }
  forEach(i) {
    this.isDirty && this.children.sort(b5), this.isDirty = !1, this.children.forEach(i);
  }
}
function S5(a, i) {
  const r = Nt.now(), l = ({ timestamp: f }) => {
    const d = f - r;
    d >= i && (sn(l), a(d - i));
  };
  return ke.setup(l, !0), () => sn(l);
}
function Yo(a) {
  return it(a) ? a.get() : a;
}
class T5 {
  constructor() {
    this.members = [];
  }
  add(i) {
    mh(this.members, i);
    for (let r = this.members.length - 1; r >= 0; r--) {
      const l = this.members[r];
      if (l === i || l === this.lead || l === this.prevLead)
        continue;
      const f = l.instance;
      (!f || f.isConnected === !1) && !l.snapshot && (Xo(this.members, l), l.unmount());
    }
    i.scheduleRender();
  }
  remove(i) {
    if (Xo(this.members, i), i === this.prevLead && (this.prevLead = void 0), i === this.lead) {
      const r = this.members[this.members.length - 1];
      r && this.promote(r);
    }
  }
  relegate(i) {
    for (let r = this.members.indexOf(i) - 1; r >= 0; r--) {
      const l = this.members[r];
      if (l.isPresent !== !1 && l.instance?.isConnected !== !1)
        return this.promote(l), !0;
    }
    return !1;
  }
  promote(i, r) {
    const l = this.lead;
    if (i !== l && (this.prevLead = l, this.lead = i, i.show(), l)) {
      l.updateSnapshot(), i.scheduleRender();
      const { layoutDependency: f } = l.options, { layoutDependency: d } = i.options;
      (f === void 0 || f !== d) && (i.resumeFrom = l, r && (l.preserveOpacity = !0), l.snapshot && (i.snapshot = l.snapshot, i.snapshot.latestValues = l.animationValues || l.latestValues), i.root?.isUpdating && (i.isLayoutDirty = !0)), i.options.crossfade === !1 && l.hide();
    }
  }
  exitAnimationComplete() {
    this.members.forEach((i) => {
      i.options.onExitComplete?.(), i.resumingFrom?.options.onExitComplete?.();
    });
  }
  scheduleRender() {
    this.members.forEach((i) => i.instance && i.scheduleRender(!1));
  }
  removeLeadSnapshot() {
    this.lead?.snapshot && (this.lead.snapshot = void 0);
  }
}
const Go = {
  /**
   * Global flag as to whether the tree has animated since the last time
   * we resized the window
   */
  hasAnimatedSinceResize: !0,
  /**
   * We set this to true once, on the first update. Any nodes added to the tree beyond that
   * update will be given a `data-projection-id` attribute.
   */
  hasEverUpdated: !1
}, cd = ["", "X", "Y", "Z"], j5 = 1e3;
let N5 = 0;
function ud(a, i, r, l) {
  const { latestValues: f } = i;
  f[a] && (r[a] = f[a], i.setStaticValue(a, 0), l && (l[a] = 0));
}
function Ix(a) {
  if (a.hasCheckedOptimisedAppear = !0, a.root === a)
    return;
  const { visualElement: i } = a.options;
  if (!i)
    return;
  const r = xx(i);
  if (window.MotionHasOptimisedAnimation(r, "transform")) {
    const { layout: f, layoutId: d } = a.options;
    window.MotionCancelOptimisedAnimation(r, "transform", ke, !(f || d));
  }
  const { parent: l } = a;
  l && !l.hasCheckedOptimisedAppear && Ix(l);
}
function eb({ attachResizeListener: a, defaultParent: i, measureScroll: r, checkIsScrollRoot: l, resetTransform: f }) {
  return class {
    constructor(h = {}, m = i?.()) {
      this.id = N5++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(E5), this.nodes.forEach(R5), this.nodes.forEach(D5), this.nodes.forEach(_5);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = h, this.root = m ? m.root || m : this, this.path = m ? [...m.path, m] : [], this.parent = m, this.depth = m ? m.depth + 1 : 0;
      for (let y = 0; y < this.path.length; y++)
        this.path[y].shouldResetTransform = !0;
      this.root === this && (this.nodes = new w5());
    }
    addEventListener(h, m) {
      return this.eventHandlers.has(h) || this.eventHandlers.set(h, new ph()), this.eventHandlers.get(h).add(m);
    }
    notifyListeners(h, ...m) {
      const y = this.eventHandlers.get(h);
      y && y.notify(...m);
    }
    hasListeners(h) {
      return this.eventHandlers.has(h);
    }
    /**
     * Lifecycles
     */
    mount(h) {
      if (this.instance)
        return;
      this.isSVG = Dh(h) && !N3(h), this.instance = h;
      const { layoutId: m, layout: y, visualElement: x } = this.options;
      if (x && !x.current && x.mount(h), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (y || m) && (this.isLayoutDirty = !0), a) {
        let v, g = 0;
        const w = () => this.root.updateBlockedByResize = !1;
        ke.read(() => {
          g = window.innerWidth;
        }), a(h, () => {
          const T = window.innerWidth;
          T !== g && (g = T, this.root.updateBlockedByResize = !0, v && v(), v = S5(w, 250), Go.hasAnimatedSinceResize && (Go.hasAnimatedSinceResize = !1, this.nodes.forEach(Ey)));
        });
      }
      m && this.root.registerSharedNode(m, this), this.options.animate !== !1 && x && (m || y) && this.addEventListener("didUpdate", ({ delta: v, hasLayoutChanged: g, hasRelativeLayoutChanged: w, layout: T }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const A = this.options.transition || x.getDefaultTransition() || H5, { onLayoutAnimationStart: N, onLayoutAnimationComplete: C } = x.getProps(), V = !this.targetLayout || !Fx(this.targetLayout, T), q = !g && w;
        if (this.options.layoutRoot || this.resumeFrom || q || g && (V || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const U = {
            ..._h(A, "layout"),
            onPlay: N,
            onComplete: C
          };
          (x.shouldReduceMotion || this.options.layoutRoot) && (U.delay = 0, U.type = !1), this.startAnimation(U), this.setAnimationOrigin(v, q, U.path);
        } else
          g || Ey(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = T;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const h = this.getStack();
      h && h.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), sn(this.updateProjection);
    }
    // only on the root
    blockUpdate() {
      this.updateManuallyBlocked = !0;
    }
    unblockUpdate() {
      this.updateManuallyBlocked = !1;
    }
    isUpdateBlocked() {
      return this.updateManuallyBlocked || this.updateBlockedByResize;
    }
    isTreeAnimationBlocked() {
      return this.isAnimationBlocked || this.parent && this.parent.isTreeAnimationBlocked() || !1;
    }
    // Note: currently only running on root node
    startUpdate() {
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(V5), this.animationId++);
    }
    getTransformTemplate() {
      const { visualElement: h } = this.options;
      return h && h.getProps().transformTemplate;
    }
    willUpdate(h = !0) {
      if (this.root.hasTreeAnimated = !0, this.root.isUpdateBlocked()) {
        this.options.onExitComplete && this.options.onExitComplete();
        return;
      }
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Ix(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
        return;
      this.isLayoutDirty = !0;
      for (let v = 0; v < this.path.length; v++) {
        const g = this.path[v];
        g.shouldResetTransform = !0, (typeof g.latestValues.x == "string" || typeof g.latestValues.y == "string") && (g.isLayoutDirty = !0), g.updateScroll("snapshot"), g.options.layoutRoot && g.willUpdate(!1);
      }
      const { layoutId: m, layout: y } = this.options;
      if (m === void 0 && !y)
        return;
      const x = this.getTransformTemplate();
      this.prevTransformTemplateValue = x ? x(this.latestValues, "") : void 0, this.updateSnapshot(), h && this.notifyListeners("willUpdate");
    }
    update() {
      if (this.updateScheduled = !1, this.isUpdateBlocked()) {
        const y = this.updateBlockedByResize;
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), y && this.nodes.forEach(C5), this.nodes.forEach(ky);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Ay);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(z5), this.nodes.forEach(O5), this.nodes.forEach(k5), this.nodes.forEach(A5)) : this.nodes.forEach(Ay), this.clearAllSnapshots();
      const m = Nt.now();
      ct.delta = Sn(0, 1e3 / 60, m - ct.timestamp), ct.timestamp = m, ct.isProcessing = !0, ed.update.process(ct), ed.preRender.process(ct), ed.render.process(ct), ct.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, js.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(M5), this.sharedNodes.forEach(U5);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, ke.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      ke.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !kt(this.snapshot.measuredBox.x) && !kt(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let y = 0; y < this.path.length; y++)
          this.path[y].updateScroll();
      const h = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = at()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
      const { visualElement: m } = this.options;
      m && m.notify("LayoutMeasure", this.layout.layoutBox, h ? h.layoutBox : void 0);
    }
    updateScroll(h = "measure") {
      let m = !!(this.options.layoutScroll && this.instance);
      if (this.scroll && this.scroll.animationId === this.root.animationId && this.scroll.phase === h && (m = !1), m && this.instance) {
        const y = l(this.instance);
        this.scroll = {
          animationId: this.root.animationId,
          phase: h,
          isRoot: y,
          offset: r(this.instance),
          wasRoot: this.scroll ? this.scroll.isRoot : y
        };
      }
    }
    resetTransform() {
      if (!f)
        return;
      const h = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, m = this.projectionDelta && !Jx(this.projectionDelta), y = this.getTransformTemplate(), x = y ? y(this.latestValues, "") : void 0, v = x !== this.prevTransformTemplateValue;
      h && this.instance && (m || hi(this.latestValues) || v) && (f(this.instance, x), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(h = !0) {
      const m = this.measurePageBox();
      let y = this.removeElementScroll(m);
      return h && (y = this.removeTransform(y)), q5(y), {
        animationId: this.root.animationId,
        measuredBox: m,
        layoutBox: y,
        latestValues: {},
        source: this.id
      };
    }
    measurePageBox() {
      const { visualElement: h } = this.options;
      if (!h)
        return at();
      const m = h.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Y5))) {
        const { scroll: x } = this.root;
        x && (Ln(m.x, x.offset.x), Ln(m.y, x.offset.y));
      }
      return m;
    }
    removeElementScroll(h) {
      const m = at();
      if (hn(m, h), this.scroll?.wasRoot)
        return m;
      for (let y = 0; y < this.path.length; y++) {
        const x = this.path[y], { scroll: v, options: g } = x;
        x !== this.root && v && g.layoutScroll && (v.wasRoot && hn(m, h), Ln(m.x, v.offset.x), Ln(m.y, v.offset.y));
      }
      return m;
    }
    applyTransform(h, m = !1, y) {
      const x = y || at();
      hn(x, h);
      for (let v = 0; v < this.path.length; v++) {
        const g = this.path[v];
        !m && g.options.layoutScroll && g.scroll && g !== g.root && (Ln(x.x, -g.scroll.offset.x), Ln(x.y, -g.scroll.offset.y)), hi(g.latestValues) && qo(x, g.latestValues, g.layout?.layoutBox);
      }
      return hi(this.latestValues) && qo(x, this.latestValues, this.layout?.layoutBox), x;
    }
    removeTransform(h) {
      const m = at();
      hn(m, h);
      for (let y = 0; y < this.path.length; y++) {
        const x = this.path[y];
        if (!hi(x.latestValues))
          continue;
        let v;
        x.instance && (Zd(x.latestValues) && x.updateSnapshot(), v = at(), hn(v, x.measurePageBox())), vy(m, x.latestValues, x.snapshot?.layoutBox, v);
      }
      return hi(this.latestValues) && vy(m, this.latestValues), m;
    }
    setTargetDelta(h) {
      this.targetDelta = h, this.root.scheduleUpdateProjection(), this.isProjectionDirty = !0;
    }
    setOptions(h) {
      this.options = {
        ...this.options,
        ...h,
        crossfade: h.crossfade !== void 0 ? h.crossfade : !0
      };
    }
    clearMeasurements() {
      this.scroll = void 0, this.layout = void 0, this.snapshot = void 0, this.prevTransformTemplateValue = void 0, this.targetDelta = void 0, this.target = void 0, this.isLayoutDirty = !1;
    }
    forceRelativeParentToResolveTarget() {
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== ct.timestamp && this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(h = !1) {
      const m = this.getLead();
      this.isProjectionDirty || (this.isProjectionDirty = m.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = m.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = m.isSharedProjectionDirty);
      const y = !!this.resumingFrom || this !== m;
      if (!(h || y && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize))
        return;
      const { layout: v, layoutId: g } = this.options;
      if (!this.layout || !(v || g))
        return;
      this.resolvedRelativeTargetAt = ct.timestamp;
      const w = this.getClosestProjectingParent();
      w && this.linkedParentVersion !== w.layoutVersion && !w.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && w && w.layout ? this.createRelativeTarget(w, this.layout.layoutBox, w.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = at(), this.targetWithTransforms = at()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), c5(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : hn(this.target, this.layout.layoutBox), Lx(this.target, this.targetDelta)) : hn(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && w && !!w.resumingFrom == !!this.resumingFrom && !w.options.layoutScroll && w.target && this.animationProgress !== 1 ? this.createRelativeTarget(w, this.target, w.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Zd(this.parent.latestValues) || Ux(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(h, m, y) {
      this.relativeParent = h, this.linkedParentVersion = h.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = at(), this.relativeTargetOrigin = at(), Fo(this.relativeTargetOrigin, m, y, this.options.layoutAnchor || void 0), hn(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const h = this.getLead(), m = !!this.resumingFrom || this !== h;
      let y = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (y = !1), m && (this.isSharedProjectionDirty || this.isTransformDirty) && (y = !1), this.resolvedRelativeTargetAt === ct.timestamp && (y = !1), y)
        return;
      const { layout: x, layoutId: v } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(x || v))
        return;
      hn(this.layoutCorrected, this.layout.layoutBox);
      const g = this.treeScale.x, w = this.treeScale.y;
      L3(this.layoutCorrected, this.treeScale, this.path, m), h.layout && !h.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (h.target = h.layout.layoutBox, h.targetWithTransforms = at());
      const { target: T } = h;
      if (!T) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (fy(this.prevProjectionDelta.x, this.projectionDelta.x), fy(this.prevProjectionDelta.y, this.projectionDelta.y)), Ul(this.projectionDelta, this.layoutCorrected, T, this.latestValues), (this.treeScale.x !== g || this.treeScale.y !== w || !Sy(this.projectionDelta.x, this.prevProjectionDelta.x) || !Sy(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", T));
    }
    hide() {
      this.isVisible = !1;
    }
    show() {
      this.isVisible = !0;
    }
    scheduleRender(h = !0) {
      if (this.options.visualElement?.scheduleRender(), h) {
        const m = this.getStack();
        m && m.scheduleRender();
      }
      this.resumingFrom && !this.resumingFrom.instance && (this.resumingFrom = void 0);
    }
    createProjectionDeltas() {
      this.prevProjectionDelta = ys(), this.projectionDelta = ys(), this.projectionDeltaWithTransform = ys();
    }
    setAnimationOrigin(h, m = !1, y) {
      const x = this.snapshot, v = x ? x.latestValues : {}, g = { ...this.latestValues }, w = ys();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !m;
      const T = at(), A = x ? x.source : void 0, N = this.layout ? this.layout.source : void 0, C = A !== N, V = this.getStack(), q = !V || V.members.length <= 1, U = !!(C && !q && this.options.crossfade === !0 && !this.path.some(B5));
      this.animationProgress = 0;
      let H;
      const Z = y?.interpolateProjection(h);
      this.mixTargetDelta = (G) => {
        const K = G / 1e3, Y = Z?.(K);
        Y ? (w.x.translate = Y.x, w.x.scale = He(h.x.scale, 1, K), w.x.origin = h.x.origin, w.x.originPoint = h.x.originPoint, w.y.translate = Y.y, w.y.scale = He(h.y.scale, 1, K), w.y.origin = h.y.origin, w.y.originPoint = h.y.originPoint) : (_y(w.x, h.x, K), _y(w.y, h.y, K)), this.setTargetDelta(w), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Fo(T, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), L5(this.relativeTarget, this.relativeTargetOrigin, T, K), H && h5(this.relativeTarget, H) && (this.isProjectionDirty = !1), H || (H = at()), hn(H, this.relativeTarget)), C && (this.animationValues = g, g5(g, v, this.latestValues, K, U, q)), Y && Y.rotate !== void 0 && (this.animationValues || (this.animationValues = g), this.animationValues.pathRotation = Y.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = K;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(h) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (sn(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ke.update(() => {
        Go.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = yn(0)), this.motionValue.jump(0, !1), this.currentAnimation = x5(this.motionValue, [0, 1e3], {
          ...h,
          velocity: 0,
          isSync: !0,
          onUpdate: (m) => {
            this.mixTargetDelta(m), h.onUpdate && h.onUpdate(m);
          },
          onComplete: () => {
            h.onComplete && h.onComplete(), this.completeAnimation();
          }
        }), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const h = this.getStack();
      h && h.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(j5), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const h = this.getLead();
      let { targetWithTransforms: m, target: y, layout: x, latestValues: v } = h;
      if (!(!m || !y || !x)) {
        if (this !== h && this.layout && x && tb(this.options.animationType, this.layout.layoutBox, x.layoutBox)) {
          y = this.target || at();
          const g = kt(this.layout.layoutBox.x);
          y.x.min = h.target.x.min, y.x.max = y.x.min + g;
          const w = kt(this.layout.layoutBox.y);
          y.y.min = h.target.y.min, y.y.max = y.y.min + w;
        }
        hn(m, y), qo(m, v), Ul(this.projectionDeltaWithTransform, this.layoutCorrected, m, v);
      }
    }
    registerSharedNode(h, m) {
      this.sharedNodes.has(h) || this.sharedNodes.set(h, new T5()), this.sharedNodes.get(h).add(m);
      const x = m.options.initialPromotionConfig;
      m.promote({
        transition: x ? x.transition : void 0,
        preserveFollowOpacity: x && x.shouldPreserveFollowOpacity ? x.shouldPreserveFollowOpacity(m) : void 0
      });
    }
    isLead() {
      const h = this.getStack();
      return h ? h.lead === this : !0;
    }
    getLead() {
      const { layoutId: h } = this.options;
      return h ? this.getStack()?.lead || this : this;
    }
    getPrevLead() {
      const { layoutId: h } = this.options;
      return h ? this.getStack()?.prevLead : void 0;
    }
    getStack() {
      const { layoutId: h } = this.options;
      if (h)
        return this.root.sharedNodes.get(h);
    }
    promote({ needsReset: h, transition: m, preserveFollowOpacity: y } = {}) {
      const x = this.getStack();
      x && x.promote(this, y), h && (this.projectionDelta = void 0, this.needsReset = !0), m && this.setOptions({ transition: m });
    }
    relegate() {
      const h = this.getStack();
      return h ? h.relegate(this) : !1;
    }
    resetSkewAndRotation() {
      const { visualElement: h } = this.options;
      if (!h)
        return;
      let m = !1;
      const { latestValues: y } = h;
      if ((y.z || y.rotate || y.rotateX || y.rotateY || y.rotateZ || y.skewX || y.skewY) && (m = !0), !m)
        return;
      const x = {};
      y.z && ud("z", h, x, this.animationValues);
      for (let v = 0; v < cd.length; v++)
        ud(`rotate${cd[v]}`, h, x, this.animationValues), ud(`skew${cd[v]}`, h, x, this.animationValues);
      h.render();
      for (const v in x)
        h.setStaticValue(v, x[v]), this.animationValues && (this.animationValues[v] = x[v]);
      h.scheduleRender();
    }
    applyProjectionStyles(h, m) {
      if (!this.instance || this.isSVG)
        return;
      if (!this.isVisible) {
        h.visibility = "hidden";
        return;
      }
      const y = this.getTransformTemplate();
      if (this.needsReset) {
        this.needsReset = !1, h.visibility = "", h.opacity = "", h.pointerEvents = Yo(m?.pointerEvents) || "", h.transform = y ? y(this.latestValues, "") : "none";
        return;
      }
      const x = this.getLead();
      if (!this.projectionDelta || !this.layout || !x.target) {
        this.options.layoutId && (h.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, h.pointerEvents = Yo(m?.pointerEvents) || ""), this.hasProjected && !hi(this.latestValues) && (h.transform = y ? y({}, "") : "none", this.hasProjected = !1);
        return;
      }
      h.visibility = "";
      const v = x.animationValues || x.latestValues;
      this.applyTransformsToTarget();
      let g = m5(this.projectionDeltaWithTransform, this.treeScale, v);
      y && (g = y(v, g)), h.transform = g;
      const { x: w, y: T } = this.projectionDelta;
      h.transformOrigin = `${w.origin * 100}% ${T.origin * 100}% 0`, x.animationValues ? h.opacity = x === this ? v.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : v.opacityExit : h.opacity = x === this ? v.opacity !== void 0 ? v.opacity : "" : v.opacityExit !== void 0 ? v.opacityExit : 0;
      for (const A in Qd) {
        if (v[A] === void 0)
          continue;
        const { correct: N, applyTo: C, isCSSVariable: V } = Qd[A], q = g === "none" ? v[A] : N(v[A], x);
        if (C) {
          const U = C.length;
          for (let H = 0; H < U; H++)
            h[C[H]] = q;
        } else
          V ? this.options.visualElement.renderState.vars[A] = q : h[A] = q;
      }
      this.options.layoutId && (h.pointerEvents = x === this ? Yo(m?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((h) => h.currentAnimation?.stop()), this.root.nodes.forEach(ky), this.root.sharedNodes.clear();
    }
  };
}
function k5(a) {
  a.updateLayout();
}
function A5(a) {
  const i = a.resumeFrom?.snapshot || a.snapshot;
  if (a.isLead() && a.layout && i && a.hasListeners("didUpdate")) {
    const { layoutBox: r, measuredBox: l } = a.layout, { animationType: f } = a.options, d = i.source !== a.layout.source;
    if (f === "size")
      Un((v) => {
        const g = d ? i.measuredBox[v] : i.layoutBox[v], w = kt(g);
        g.min = r[v].min, g.max = g.min + w;
      });
    else if (f === "x" || f === "y") {
      const v = f === "x" ? "y" : "x";
      Pd(d ? i.measuredBox[v] : i.layoutBox[v], r[v]);
    } else tb(f, i.layoutBox, r) && Un((v) => {
      const g = d ? i.measuredBox[v] : i.layoutBox[v], w = kt(r[v]);
      g.max = g.min + w, a.relativeTarget && !a.currentAnimation && (a.isProjectionDirty = !0, a.relativeTarget[v].max = a.relativeTarget[v].min + w);
    });
    const h = ys();
    Ul(h, r, i.layoutBox);
    const m = ys();
    d ? Ul(m, a.applyTransform(l, !0), i.measuredBox) : Ul(m, r, i.layoutBox);
    const y = !Jx(h);
    let x = !1;
    if (!a.resumeFrom) {
      const v = a.getClosestProjectingParent();
      if (v && !v.resumeFrom) {
        const { snapshot: g, layout: w } = v;
        if (g && w) {
          const T = a.options.layoutAnchor || void 0, A = at();
          Fo(A, i.layoutBox, g.layoutBox, T);
          const N = at();
          Fo(N, r, w.layoutBox, T), Fx(A, N) || (x = !0), v.options.layoutRoot && (a.relativeTarget = N, a.relativeTargetOrigin = A, a.relativeParent = v);
        }
      }
    }
    a.notifyListeners("didUpdate", {
      layout: r,
      snapshot: i,
      delta: m,
      layoutDelta: h,
      hasLayoutChanged: y,
      hasRelativeLayoutChanged: x
    });
  } else if (a.isLead()) {
    const { onExitComplete: r } = a.options;
    r && r();
  }
  a.options.transition = void 0;
}
function E5(a) {
  a.parent && (a.isProjecting() || (a.isProjectionDirty = a.parent.isProjectionDirty), a.isSharedProjectionDirty || (a.isSharedProjectionDirty = !!(a.isProjectionDirty || a.parent.isProjectionDirty || a.parent.isSharedProjectionDirty)), a.isTransformDirty || (a.isTransformDirty = a.parent.isTransformDirty));
}
function _5(a) {
  a.isProjectionDirty = a.isSharedProjectionDirty = a.isTransformDirty = !1;
}
function M5(a) {
  a.clearSnapshot();
}
function ky(a) {
  a.clearMeasurements();
}
function C5(a) {
  a.isLayoutDirty = !0, a.updateLayout();
}
function Ay(a) {
  a.isLayoutDirty = !1;
}
function z5(a) {
  a.isAnimationBlocked && a.layout && !a.isLayoutDirty && (a.snapshot = a.layout, a.isLayoutDirty = !0);
}
function O5(a) {
  const { visualElement: i } = a.options;
  i && i.getProps().onBeforeLayoutMeasure && i.notify("BeforeLayoutMeasure"), a.resetTransform();
}
function Ey(a) {
  a.finishAnimation(), a.targetDelta = a.relativeTarget = a.target = void 0, a.isProjectionDirty = !0;
}
function R5(a) {
  a.resolveTargetDelta();
}
function D5(a) {
  a.calcProjection();
}
function V5(a) {
  a.resetSkewAndRotation();
}
function U5(a) {
  a.removeLeadSnapshot();
}
function _y(a, i, r) {
  a.translate = He(i.translate, 0, r), a.scale = He(i.scale, 1, r), a.origin = i.origin, a.originPoint = i.originPoint;
}
function My(a, i, r, l) {
  a.min = He(i.min, r.min, l), a.max = He(i.max, r.max, l);
}
function L5(a, i, r, l) {
  My(a.x, i.x, r.x, l), My(a.y, i.y, r.y, l);
}
function B5(a) {
  return a.animationValues && a.animationValues.opacityExit !== void 0;
}
const H5 = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Cy = (a) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(a), zy = Cy("applewebkit/") && !Cy("chrome/") ? Math.round : Ot;
function Oy(a) {
  a.min = zy(a.min), a.max = zy(a.max);
}
function q5(a) {
  Oy(a.x), Oy(a.y);
}
function tb(a, i, r) {
  return a === "position" || a === "preserve-aspect" && !o5(wy(i), wy(r), 0.2);
}
function Y5(a) {
  return a !== a.root && a.scroll?.wasRoot;
}
const G5 = eb({
  attachResizeListener: (a, i) => Gl(a, "resize", i),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), fd = {
  current: void 0
}, nb = eb({
  measureScroll: (a) => ({
    x: a.scrollLeft,
    y: a.scrollTop
  }),
  defaultParent: () => {
    if (!fd.current) {
      const a = new G5({});
      a.mount(window), a.setOptions({ layoutScroll: !0 }), fd.current = a;
    }
    return fd.current;
  },
  resetTransform: (a, i) => {
    a.style.transform = i !== void 0 ? i : "none";
  },
  checkIsScrollRoot: (a) => window.getComputedStyle(a).position === "fixed"
}), Pl = O.createContext({
  transformPagePoint: (a) => a,
  isStatic: !1,
  reducedMotion: "never"
});
function Ry(a, i) {
  if (typeof a == "function")
    return a(i);
  a != null && (a.current = i);
}
function X5(...a) {
  return (i) => {
    let r = !1;
    const l = a.map((f) => {
      const d = Ry(f, i);
      return !r && typeof d == "function" && (r = !0), d;
    });
    if (r)
      return () => {
        for (let f = 0; f < l.length; f++) {
          const d = l[f];
          typeof d == "function" ? d() : Ry(a[f], null);
        }
      };
  };
}
function $5(...a) {
  return O.useCallback(X5(...a), a);
}
class Z5 extends O.Component {
  getSnapshotBeforeUpdate(i) {
    const r = this.props.childRef.current;
    if (Vl(r) && i.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const l = r.offsetParent, f = Vl(l) && l.offsetWidth || 0, d = Vl(l) && l.offsetHeight || 0, h = getComputedStyle(r), m = this.props.sizeRef.current;
      m.height = parseFloat(h.height), m.width = parseFloat(h.width), m.top = r.offsetTop, m.left = r.offsetLeft, m.right = f - m.width - m.left, m.bottom = d - m.height - m.top, m.direction = h.direction;
    }
    return null;
  }
  /**
   * Required with getSnapshotBeforeUpdate to stop React complaining.
   */
  componentDidUpdate() {
  }
  render() {
    return this.props.children;
  }
}
function K5({ children: a, isPresent: i, anchorX: r, anchorY: l, root: f, pop: d }) {
  const h = O.useId(), m = O.useRef(null), y = O.useRef({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: x } = O.useContext(Pl), v = d !== !1 ? a.props?.ref ?? a?.ref : void 0, g = $5(m, v);
  return O.useInsertionEffect(() => {
    const { width: w, height: T, top: A, left: N, right: C, bottom: V, direction: q } = y.current;
    if (i || d === !1 || !m.current || !w || !T)
      return;
    const U = q === "rtl", H = r === "left" ? U ? `right: ${C}` : `left: ${N}` : U ? `left: ${N}` : `right: ${C}`, Z = l === "bottom" ? `bottom: ${V}` : `top: ${A}`;
    m.current.dataset.motionPopId = h;
    const G = document.createElement("style");
    x && (G.nonce = x);
    const K = f ?? document.head;
    return K.appendChild(G), G.sheet && G.sheet.insertRule(`
          [data-motion-pop-id="${h}"] {
            position: absolute !important;
            width: ${w}px !important;
            height: ${T}px !important;
            ${H}px !important;
            ${Z}px !important;
          }
        `), () => {
      m.current?.removeAttribute("data-motion-pop-id"), K.contains(G) && K.removeChild(G);
    };
  }, [i]), u.jsx(Z5, { isPresent: i, childRef: m, sizeRef: y, pop: d, children: d === !1 ? a : O.cloneElement(a, { ref: g }) });
}
const Q5 = ({ children: a, initial: i, isPresent: r, onExitComplete: l, custom: f, presenceAffectsLayout: d, mode: h, anchorX: m, anchorY: y, root: x }) => {
  const v = ks(P5), g = O.useId(), w = O.useRef(r), T = O.useRef(l);
  $l(() => {
    w.current = r, T.current = l;
  });
  let A = !0, N = O.useMemo(() => (A = !1, {
    id: g,
    initial: i,
    isPresent: r,
    custom: f,
    onExitComplete: (C) => {
      v.set(C, !0);
      for (const V of v.values())
        if (!V)
          return;
      l && l();
    },
    register: (C) => (v.set(C, !1), () => {
      v.delete(C), !w.current && !v.size && T.current?.();
    })
  }), [r, v, l]);
  return d && A && (N = { ...N }), O.useMemo(() => {
    v.forEach((C, V) => v.set(V, !1));
  }, [r]), O.useEffect(() => {
    !r && !v.size && l && l();
  }, [r]), a = u.jsx(K5, { pop: h === "popLayout", isPresent: r, anchorX: m, anchorY: y, root: x, children: a }), u.jsx(ac.Provider, { value: N, children: a });
};
function P5() {
  return /* @__PURE__ */ new Map();
}
function ab(a = !0) {
  const i = O.useContext(ac);
  if (i === null)
    return [!0, null];
  const { isPresent: r, onExitComplete: l, register: f } = i, d = O.useId();
  O.useEffect(() => {
    if (a)
      return f(d);
  }, [a]);
  const h = O.useCallback(() => a && l && l(d), [d, l, a]);
  return !r && l ? [!1, h] : [!0];
}
const Mo = (a) => a.key || "";
function Dy(a) {
  const i = [];
  return O.Children.forEach(a, (r) => {
    O.isValidElement(r) && i.push(r);
  }), i;
}
const Hh = ({ children: a, custom: i, initial: r = !0, onExitComplete: l, presenceAffectsLayout: f = !0, mode: d = "sync", propagate: h = !1, anchorX: m = "left", anchorY: y = "top", root: x }) => {
  const [v, g] = ab(h), w = O.useMemo(() => Dy(a), [a]), T = h && !v ? [] : w.map(Mo), A = O.useRef(!0), N = O.useRef(w), C = ks(() => /* @__PURE__ */ new Map()), V = O.useRef(/* @__PURE__ */ new Set()), [q, U] = O.useState(w), [H, Z] = O.useState(w);
  $l(() => {
    A.current = !1, N.current = w;
    for (let Y = 0; Y < H.length; Y++) {
      const ae = Mo(H[Y]);
      T.includes(ae) ? (C.delete(ae), V.current.delete(ae)) : C.get(ae) !== !0 && C.set(ae, !1);
    }
  }, [H, T.length, T.join("-")]);
  const G = [];
  if (w !== q) {
    let Y = [...w];
    for (let ae = 0; ae < H.length; ae++) {
      const Q = H[ae], ce = Mo(Q);
      T.includes(ce) || (Y.splice(ae, 0, Q), G.push(Q));
    }
    return d === "wait" && G.length && (Y = G), Z(Dy(Y)), U(w), null;
  }
  const { forceRender: K } = O.useContext(hh);
  return u.jsx(u.Fragment, { children: H.map((Y) => {
    const ae = Mo(Y), Q = h && !v ? !1 : w === H || T.includes(ae), ce = () => {
      if (V.current.has(ae))
        return;
      if (C.has(ae))
        V.current.add(ae), C.set(ae, !0);
      else
        return;
      let $ = !0;
      C.forEach((Le) => {
        Le || ($ = !1);
      }), $ && (K?.(), Z(N.current), h && g?.(), l && l());
    };
    return u.jsx(Q5, { isPresent: Q, initial: !A.current || r ? void 0 : !1, custom: i, presenceAffectsLayout: f, mode: d, root: x, onExitComplete: Q ? void 0 : ce, anchorX: m, anchorY: y, children: Y }, ae);
  }) });
}, ib = O.createContext({ strict: !1 }), Vy = {
  animation: [
    "animate",
    "variants",
    "whileHover",
    "whileTap",
    "exit",
    "whileInView",
    "whileFocus",
    "whileDrag"
  ],
  exit: ["exit"],
  drag: ["drag", "dragControls"],
  focus: ["whileFocus"],
  hover: ["whileHover", "onHoverStart", "onHoverEnd"],
  tap: ["whileTap", "onTap", "onTapStart", "onTapCancel"],
  pan: ["onPan", "onPanStart", "onPanSessionStart", "onPanEnd"],
  inView: ["whileInView", "onViewportEnter", "onViewportLeave"],
  layout: ["layout", "layoutId"]
};
let Uy = !1;
function J5() {
  if (Uy)
    return;
  const a = {};
  for (const i in Vy)
    a[i] = {
      isEnabled: (r) => Vy[i].some((l) => !!r[l])
    };
  Rx(a), Uy = !0;
}
function sb() {
  return J5(), R3();
}
function F5(a) {
  const i = sb();
  for (const r in a)
    i[r] = {
      ...i[r],
      ...a[r]
    };
  Rx(i);
}
const W5 = /* @__PURE__ */ new Set([
  "animate",
  "exit",
  "variants",
  "initial",
  "style",
  "values",
  "variants",
  "transition",
  "transformTemplate",
  "custom",
  "inherit",
  "onBeforeLayoutMeasure",
  "onAnimationStart",
  "onAnimationComplete",
  "onUpdate",
  "onDragStart",
  "onDrag",
  "onDragEnd",
  "onMeasureDragConstraints",
  "onDirectionLock",
  "onDragTransitionEnd",
  "_dragX",
  "_dragY",
  "onHoverStart",
  "onHoverEnd",
  "onViewportEnter",
  "onViewportLeave",
  "globalTapTarget",
  "propagate",
  "ignoreStrict",
  "viewport"
]);
function Wo(a) {
  return a.startsWith("while") || a.startsWith("drag") && a !== "draggable" || a.startsWith("layout") || a.startsWith("onTap") || a.startsWith("onPan") || a.startsWith("onLayout") || W5.has(a);
}
var I5 = (a) => {
  throw new Error("optional peer dependency not bundled: " + a);
};
let lb = (a) => !Wo(a);
function ek(a) {
  typeof a == "function" && (lb = (i) => i.startsWith("on") ? !Wo(i) : a(i));
}
try {
  ek(I5("@emotion/is-prop-valid").default);
} catch {
}
function tk(a, i, r) {
  const l = {};
  for (const f in a)
    f === "values" && typeof a.values == "object" || it(a[f]) || (lb(f) || r === !0 && Wo(f) || !i && !Wo(f) || // If trying to use native HTML drag events, forward drag listeners
    a.draggable && f.startsWith("onDrag")) && (l[f] = a[f]);
  return l;
}
const oc = /* @__PURE__ */ O.createContext({});
function nk(a, i) {
  if (rc(a)) {
    const { initial: r, animate: l } = a;
    return {
      initial: r === !1 || Yl(r) ? r : void 0,
      animate: Yl(l) ? l : void 0
    };
  }
  return a.inherit !== !1 ? i : {};
}
function ak(a) {
  const { initial: i, animate: r } = nk(a, O.useContext(oc));
  return O.useMemo(() => ({ initial: i, animate: r }), [Ly(i), Ly(r)]);
}
function Ly(a) {
  return Array.isArray(a) ? a.join(" ") : a;
}
const qh = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function rb(a, i, r) {
  for (const l in i)
    !it(i[l]) && !qx(l, r) && (a[l] = i[l]);
}
function ik({ transformTemplate: a }, i) {
  return O.useMemo(() => {
    const r = qh();
    return Lh(r, i, a), Object.assign({}, r.vars, r.style);
  }, [i]);
}
function sk(a, i) {
  const r = a.style || {}, l = {};
  return rb(l, r, a), Object.assign(l, ik(a, i)), l;
}
function lk(a, i) {
  const r = {}, l = sk(a, i);
  return a.drag && a.dragListener !== !1 && (r.draggable = !1, l.userSelect = l.WebkitUserSelect = l.WebkitTouchCallout = "none", l.touchAction = a.drag === !0 ? "none" : `pan-${a.drag === "x" ? "y" : "x"}`), a.tabIndex === void 0 && (a.onTap || a.onTapStart || a.whileTap) && (r.tabIndex = 0), r.style = l, r;
}
const ob = () => ({
  ...qh(),
  attrs: {}
});
function rk(a, i, r, l) {
  const f = O.useMemo(() => {
    const d = ob();
    return Yx(d, i, Xx(l), a.transformTemplate, a.style), {
      ...d.attrs,
      style: { ...d.style }
    };
  }, [i]);
  if (a.style) {
    const d = {};
    rb(d, a.style, a), f.style = { ...d, ...f.style };
  }
  return f;
}
const ok = [
  "animate",
  "circle",
  "defs",
  "desc",
  "ellipse",
  "g",
  "image",
  "line",
  "filter",
  "marker",
  "mask",
  "metadata",
  "path",
  "pattern",
  "polygon",
  "polyline",
  "rect",
  "stop",
  "switch",
  "symbol",
  "svg",
  "text",
  "tspan",
  "use",
  "view"
];
function Yh(a) {
  return (
    /**
     * If it's not a string, it's a custom React component. Currently we only support
     * HTML custom React components.
     */
    typeof a != "string" || /**
     * If it contains a dash, the element is a custom HTML webcomponent.
     */
    a.includes("-") ? !1 : (
      /**
       * If it's in our list of lowercase SVG tags, it's an SVG component
       */
      !!(ok.indexOf(a) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(a))
    )
  );
}
function ck(a, i, r, { latestValues: l }, f, d = !1, h) {
  const y = (h ?? Yh(a) ? rk : lk)(i, l, f, a), x = tk(i, typeof a == "string", d), v = a !== O.Fragment ? { ...x, ...y, ref: r } : {}, { children: g } = i, w = O.useMemo(() => it(g) ? g.get() : g, [g]);
  return O.createElement(a, {
    ...v,
    children: w
  });
}
function uk({ scrapeMotionValuesFromProps: a, createRenderState: i }, r, l, f) {
  return {
    latestValues: fk(r, l, f, a),
    renderState: i()
  };
}
function fk(a, i, r, l) {
  const f = {}, d = l(a, {});
  for (const w in d)
    f[w] = Yo(d[w]);
  let { initial: h, animate: m } = a;
  const y = rc(a), x = zx(a);
  i && x && !y && a.inherit !== !1 && (h === void 0 && (h = i.initial), m === void 0 && (m = i.animate));
  let v = r ? r.initial === !1 : !1;
  v = v || h === !1;
  const g = v ? m : h;
  if (g && typeof g != "boolean" && !lc(g)) {
    const w = Array.isArray(g) ? g : [g];
    for (let T = 0; T < w.length; T++) {
      const A = Ch(a, w[T]);
      if (A) {
        const { transitionEnd: N, transition: C, ...V } = A;
        for (const q in V) {
          let U = V[q];
          if (Array.isArray(U)) {
            const H = v ? U.length - 1 : 0;
            U = U[H];
          }
          U !== null && (f[q] = U);
        }
        for (const q in N)
          f[q] = N[q];
      }
    }
  }
  return f;
}
const cb = (a) => (i, r) => {
  const l = O.useContext(oc), f = O.useContext(ac), d = () => uk(a, i, l, f);
  return r ? d() : ks(d);
}, dk = /* @__PURE__ */ cb({
  scrapeMotionValuesFromProps: Bh,
  createRenderState: qh
}), hk = /* @__PURE__ */ cb({
  scrapeMotionValuesFromProps: $x,
  createRenderState: ob
}), mk = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function pk(a, i, r) {
  const l = O.useRef(r);
  O.useInsertionEffect(() => {
    l.current = r;
  });
  const f = O.useRef(null);
  return O.useCallback((d) => {
    d && a.onMount?.(d), i && (d ? i.mount(d) : i.unmount());
    const h = l.current;
    if (typeof h == "function")
      if (d) {
        const m = h(d);
        typeof m == "function" && (f.current = m);
      } else f.current ? (f.current(), f.current = null) : h(d);
    else h && (h.current = d);
  }, [i]);
}
const ub = O.createContext({});
function ps(a) {
  return a && typeof a == "object" && Object.prototype.hasOwnProperty.call(a, "current");
}
function gk(a, i, r, l, f, d) {
  const { visualElement: h } = O.useContext(oc), m = O.useContext(ib), y = O.useContext(ac), x = O.useContext(Pl), v = x.reducedMotion, g = x.skipAnimations, w = O.useRef(null), T = O.useRef(!1);
  l = l || m.renderer, !w.current && l && (w.current = l(a, {
    visualState: i,
    parent: h,
    props: r,
    presenceContext: y,
    blockInitialAnimation: y ? y.initial === !1 : !1,
    reducedMotionConfig: v,
    skipAnimations: g,
    isSVG: d
  }), T.current && w.current && (w.current.manuallyAnimateOnMount = !0));
  const A = w.current, N = O.useContext(ub);
  A && !A.projection && f && (A.type === "html" || A.type === "svg") && vk(w.current, r, f, N);
  const C = O.useRef(!1);
  O.useInsertionEffect(() => {
    A && C.current && A.update(r, y);
  });
  const V = r[yx], q = O.useRef(!!V && typeof window < "u" && !window.MotionHandoffIsComplete?.(V) && window.MotionHasOptimisedAnimation?.(V));
  return $l(() => {
    T.current = !0, A && (C.current = !0, window.MotionIsMounted = !0, A.updateFeatures(), A.scheduleRenderMicrotask(), q.current && A.animationState && A.animationState.animateChanges());
  }), O.useEffect(() => {
    A && (!q.current && A.animationState && A.animationState.animateChanges(), q.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(V);
    }), q.current = !1), A.enteringChildren = void 0);
  }), A;
}
function vk(a, i, r, l) {
  const { layoutId: f, layout: d, drag: h, dragConstraints: m, layoutScroll: y, layoutRoot: x, layoutAnchor: v, layoutCrossfade: g } = i;
  a.projection = new r(a.latestValues, i["data-framer-portal-id"] ? void 0 : fb(a.parent)), a.projection.setOptions({
    layoutId: f,
    layout: d,
    alwaysMeasureLayout: !!h || m && ps(m),
    visualElement: a,
    /**
     * TODO: Update options in an effect. This could be tricky as it'll be too late
     * to update by the time layout animations run.
     * We also need to fix this safeToRemove by linking it up to the one returned by usePresence,
     * ensuring it gets called if there's no potential layout animations.
     *
     */
    animationType: typeof d == "string" ? d : "both",
    initialPromotionConfig: l,
    crossfade: g,
    layoutScroll: y,
    layoutRoot: x,
    layoutAnchor: v
  });
}
function fb(a) {
  if (a)
    return a.options.allowProjection !== !1 ? a.projection : fb(a.parent);
}
function dd(a, { forwardMotionProps: i = !1, type: r } = {}, l, f) {
  l && F5(l);
  const d = r ? r === "svg" : Yh(a), h = d ? hk : dk;
  function m(x, v) {
    let g;
    const w = {
      ...O.useContext(Pl),
      ...x,
      layoutId: yk(x)
    }, { isStatic: T } = w, A = ak(x), N = h(x, T);
    if (!T && typeof window < "u") {
      xk();
      const C = bk(w);
      g = C.MeasureLayout, A.visualElement = gk(a, N, w, f, C.ProjectionNode, d);
    }
    return u.jsxs(oc.Provider, { value: A, children: [g && A.visualElement ? u.jsx(g, { visualElement: A.visualElement, ...w }) : null, ck(a, x, pk(N, A.visualElement, v), N, T, i, d)] });
  }
  m.displayName = `motion.${typeof a == "string" ? a : `create(${a.displayName ?? a.name ?? ""})`}`;
  const y = O.forwardRef(m);
  return y[mk] = a, y;
}
function yk({ layoutId: a }) {
  const i = O.useContext(hh).id;
  return i && a !== void 0 ? i + "-" + a : a;
}
function xk(a, i) {
  O.useContext(ib).strict;
}
function bk(a) {
  const i = sb(), { drag: r, layout: l } = i;
  if (!r && !l)
    return {};
  const f = { ...r, ...l };
  return {
    MeasureLayout: r?.isEnabled(a) || l?.isEnabled(a) ? f.MeasureLayout : void 0,
    ProjectionNode: f.ProjectionNode
  };
}
function wk(a, i) {
  if (typeof Proxy > "u")
    return dd;
  const r = /* @__PURE__ */ new Map(), l = (d, h) => dd(d, h, a, i), f = (d, h) => l(d, h);
  return new Proxy(f, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (d, h) => h === "create" ? l : (r.has(h) || r.set(h, dd(h, void 0, a, i)), r.get(h))
  });
}
const Sk = (a, i) => i.isSVG ?? Yh(a) ? new F3(i) : new $3(i, {
  allowProjection: a !== O.Fragment
});
class Tk extends Ya {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(i) {
    super(i), i.animationState || (i.animationState = n5(i));
  }
  updateAnimationControlsSubscription() {
    const { animate: i } = this.node.getProps();
    lc(i) && (this.unmountControls = i.subscribe(this.node));
  }
  /**
   * Subscribe any provided AnimationControls to the component's VisualElement
   */
  mount() {
    this.updateAnimationControlsSubscription();
  }
  update() {
    const { animate: i } = this.node.getProps(), { animate: r } = this.node.prevProps || {};
    i !== r && this.updateAnimationControlsSubscription();
  }
  unmount() {
    this.node.animationState.reset(), this.unmountControls?.();
  }
}
let jk = 0;
class Nk extends Ya {
  constructor() {
    super(...arguments), this.id = jk++, this.isExitComplete = !1;
  }
  update() {
    if (!this.node.presenceContext)
      return;
    const { isPresent: i, onExitComplete: r } = this.node.presenceContext, { isPresent: l } = this.node.prevPresenceContext || {};
    if (!this.node.animationState || i === l)
      return;
    if (i && l === !1) {
      if (this.isExitComplete) {
        const { initial: d, custom: h } = this.node.getProps();
        if (typeof d == "string" || typeof d == "object" && d !== null && !Array.isArray(d)) {
          const m = yi(this.node, d, h);
          if (m) {
            const { transition: y, transitionEnd: x, ...v } = m;
            for (const g in v)
              this.node.getValue(g)?.jump(v[g]);
          }
        }
        this.node.animationState.reset(), this.node.animationState.animateChanges();
      } else
        this.node.animationState.setActive("exit", !1);
      this.isExitComplete = !1;
      return;
    }
    const f = this.node.animationState.setActive("exit", !i);
    r && !i && f.then(() => {
      this.isExitComplete = !0, r(this.id);
    });
  }
  mount() {
    const { register: i, onExitComplete: r } = this.node.presenceContext || {};
    r && r(this.id), i && (this.unmount = i(this.id));
  }
  unmount() {
  }
}
const kk = {
  animation: {
    Feature: Tk
  },
  exit: {
    Feature: Nk
  }
};
function Jl(a) {
  return {
    point: {
      x: a.pageX,
      y: a.pageY
    }
  };
}
const Ak = (a) => (i) => Rh(i) && a(i, Jl(i));
function Ll(a, i, r, l) {
  return Gl(a, i, Ak(r), l);
}
const db = ({ current: a }) => a ? a.ownerDocument.defaultView : null, By = (a, i) => Math.abs(a - i);
function Ek(a, i) {
  const r = By(a.x, i.x), l = By(a.y, i.y);
  return Math.sqrt(r ** 2 + l ** 2);
}
const Hy = /* @__PURE__ */ new Set(["auto", "scroll"]);
class hb {
  constructor(i, r, { transformPagePoint: l, contextWindow: f = window, dragSnapToOrigin: d = !1, distanceThreshold: h = 3, element: m } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (A) => {
      this.handleScroll(A.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Co(this.lastRawMoveEventInfo, this.transformPagePoint));
      const A = hd(this.lastMoveEventInfo, this.history), N = this.startEvent !== null, C = Ek(A.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!N && !C)
        return;
      const { point: V } = A, { timestamp: q } = ct;
      this.history.push({ ...V, timestamp: q });
      const { onStart: U, onMove: H } = this.handlers;
      N || (U && U(this.lastMoveEvent, A), this.startEvent = this.lastMoveEvent), H && H(this.lastMoveEvent, A);
    }, this.handlePointerMove = (A, N) => {
      this.lastMoveEvent = A, this.lastRawMoveEventInfo = N, this.lastMoveEventInfo = Co(N, this.transformPagePoint), ke.update(this.updatePoint, !0);
    }, this.handlePointerUp = (A, N) => {
      this.end();
      const { onEnd: C, onSessionEnd: V, resumeAnimation: q } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && q && q(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const U = hd(A.type === "pointercancel" ? this.lastMoveEventInfo : Co(N, this.transformPagePoint), this.history);
      this.startEvent && C && C(A, U), V && V(A, U);
    }, !Rh(i))
      return;
    this.dragSnapToOrigin = d, this.handlers = r, this.transformPagePoint = l, this.distanceThreshold = h, this.contextWindow = f || window;
    const y = Jl(i), x = Co(y, this.transformPagePoint), { point: v } = x, { timestamp: g } = ct;
    this.history = [{ ...v, timestamp: g }];
    const { onSessionStart: w } = r;
    w && w(i, hd(x, this.history));
    const T = { passive: !0, capture: !0 };
    this.removeListeners = Zl(Ll(this.contextWindow, "pointermove", this.handlePointerMove, T), Ll(this.contextWindow, "pointerup", this.handlePointerUp, T), Ll(this.contextWindow, "pointercancel", this.handlePointerUp, T)), m && this.startScrollTracking(m);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(i) {
    let r = i.parentElement;
    for (; r; ) {
      const l = getComputedStyle(r);
      (Hy.has(l.overflowX) || Hy.has(l.overflowY)) && this.scrollPositions.set(r, {
        x: r.scrollLeft,
        y: r.scrollTop
      }), r = r.parentElement;
    }
    this.scrollPositions.set(window, {
      x: window.scrollX,
      y: window.scrollY
    }), window.addEventListener("scroll", this.onElementScroll, {
      capture: !0
    }), window.addEventListener("scroll", this.onWindowScroll), this.removeScrollListeners = () => {
      window.removeEventListener("scroll", this.onElementScroll, {
        capture: !0
      }), window.removeEventListener("scroll", this.onWindowScroll);
    };
  }
  /**
   * Handle scroll compensation during drag.
   *
   * For element scroll: adjusts history origin since pageX/pageY doesn't change.
   * For window scroll: adjusts lastMoveEventInfo since pageX/pageY would change.
   */
  handleScroll(i) {
    const r = this.scrollPositions.get(i);
    if (!r)
      return;
    const l = i === window, f = l ? { x: window.scrollX, y: window.scrollY } : {
      x: i.scrollLeft,
      y: i.scrollTop
    }, d = { x: f.x - r.x, y: f.y - r.y };
    d.x === 0 && d.y === 0 || (l ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += d.x, this.lastMoveEventInfo.point.y += d.y) : this.history.length > 0 && (this.history[0].x -= d.x, this.history[0].y -= d.y), this.scrollPositions.set(i, f), ke.update(this.updatePoint, !0));
  }
  updateHandlers(i) {
    this.handlers = i;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), sn(this.updatePoint);
  }
}
function Co(a, i) {
  return i ? { point: i(a.point) } : a;
}
function qy(a, i) {
  return { x: a.x - i.x, y: a.y - i.y };
}
function hd({ point: a }, i) {
  return {
    point: a,
    delta: qy(a, mb(i)),
    offset: qy(a, _k(i)),
    velocity: Mk(i, 0.1)
  };
}
function _k(a) {
  return a[0];
}
function mb(a) {
  return a[a.length - 1];
}
function Mk(a, i) {
  if (a.length < 2)
    return { x: 0, y: 0 };
  let r = a.length - 1, l = null;
  const f = mb(a);
  for (; r >= 0 && (l = a[r], !(f.timestamp - l.timestamp > /* @__PURE__ */ $t(i))); )
    r--;
  if (!l)
    return { x: 0, y: 0 };
  l === a[0] && a.length > 2 && f.timestamp - l.timestamp > /* @__PURE__ */ $t(i) * 2 && (l = a[1]);
  const d = /* @__PURE__ */ nn(f.timestamp - l.timestamp);
  if (d === 0)
    return { x: 0, y: 0 };
  const h = {
    x: (f.x - l.x) / d,
    y: (f.y - l.y) / d
  };
  return h.x === 1 / 0 && (h.x = 0), h.y === 1 / 0 && (h.y = 0), h;
}
function Ck(a, { min: i, max: r }, l) {
  return i !== void 0 && a < i ? a = l ? He(i, a, l.min) : Math.max(a, i) : r !== void 0 && a > r && (a = l ? He(r, a, l.max) : Math.min(a, r)), a;
}
function Yy(a, i, r) {
  return {
    min: i !== void 0 ? a.min + i : void 0,
    max: r !== void 0 ? a.max + r - (a.max - a.min) : void 0
  };
}
function zk(a, { top: i, left: r, bottom: l, right: f }) {
  return {
    x: Yy(a.x, r, f),
    y: Yy(a.y, i, l)
  };
}
function Gy(a, i) {
  let r = i.min - a.min, l = i.max - a.max;
  return i.max - i.min < a.max - a.min && ([r, l] = [l, r]), { min: r, max: l };
}
function Ok(a, i) {
  return {
    x: Gy(a.x, i.x),
    y: Gy(a.y, i.y)
  };
}
function Rk(a, i) {
  let r = 0.5;
  const l = kt(a), f = kt(i);
  return f > l ? r = /* @__PURE__ */ Ss(i.min, i.max - l, a.min) : l > f && (r = /* @__PURE__ */ Ss(a.min, a.max - f, i.min)), Sn(0, 1, r);
}
function Dk(a, i) {
  const r = {};
  return i.min !== void 0 && (r.min = i.min - a.min), i.max !== void 0 && (r.max = i.max - a.min), r;
}
const Jd = 0.35;
function Vk(a = Jd) {
  return a === !1 ? a = 0 : a === !0 && (a = Jd), {
    x: Xy(a, "left", "right"),
    y: Xy(a, "top", "bottom")
  };
}
function Xy(a, i, r) {
  return {
    min: $y(a, i),
    max: $y(a, r)
  };
}
function $y(a, i) {
  return typeof a == "number" ? a : a[i] || 0;
}
const Uk = /* @__PURE__ */ new WeakMap();
class Lk {
  constructor(i) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = at(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = i;
  }
  start(i, { snapToCursor: r = !1, distanceThreshold: l } = {}) {
    const { presenceContext: f } = this.visualElement;
    if (f && f.isPresent === !1)
      return;
    const d = (g) => {
      r && this.snapToCursor(Jl(g).point), this.stopAnimation();
    }, h = (g, w) => {
      const { drag: T, dragPropagation: A, onDragStart: N } = this.getProps();
      if (T && !A && (this.openDragLock && this.openDragLock(), this.openDragLock = o3(T), !this.openDragLock))
        return;
      this.latestPointerEvent = g, this.latestPanInfo = w, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Un((V) => {
        let q = this.getAxisMotionValue(V).get() || 0;
        if (Bn.test(q)) {
          const { projection: U } = this.visualElement;
          if (U && U.layout) {
            const H = U.layout.layoutBox[V];
            H && (q = kt(H) * (parseFloat(q) / 100));
          }
        }
        this.originPoint[V] = q;
      }), N && ke.update(() => N(g, w), !1, !0), Bd(this.visualElement, "transform");
      const { animationState: C } = this.visualElement;
      C && C.setActive("whileDrag", !0);
    }, m = (g, w) => {
      this.latestPointerEvent = g, this.latestPanInfo = w;
      const { dragPropagation: T, dragDirectionLock: A, onDirectionLock: N, onDrag: C } = this.getProps();
      if (!T && !this.openDragLock)
        return;
      const { offset: V } = w;
      if (A && this.currentDirection === null) {
        this.currentDirection = Hk(V), this.currentDirection !== null && N && N(this.currentDirection);
        return;
      }
      this.updateAxis("x", w.point, V), this.updateAxis("y", w.point, V), this.visualElement.render(), C && ke.update(() => C(g, w), !1, !0);
    }, y = (g, w) => {
      this.latestPointerEvent = g, this.latestPanInfo = w, this.stop(g, w), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, x = () => {
      const { dragSnapToOrigin: g } = this.getProps();
      (g || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: v } = this.getProps();
    this.panSession = new hb(i, {
      onSessionStart: d,
      onStart: h,
      onMove: m,
      onSessionEnd: y,
      resumeAnimation: x
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: v,
      distanceThreshold: l,
      contextWindow: db(this.visualElement),
      element: this.visualElement.current
    });
  }
  /**
   * @internal
   */
  stop(i, r) {
    const l = i || this.latestPointerEvent, f = r || this.latestPanInfo, d = this.isDragging;
    if (this.cancel(), !d || !f || !l)
      return;
    const { velocity: h } = f;
    this.startAnimation(h);
    const { onDragEnd: m } = this.getProps();
    m && ke.postRender(() => m(l, f));
  }
  /**
   * @internal
   */
  cancel() {
    this.isDragging = !1;
    const { projection: i, animationState: r } = this.visualElement;
    i && (i.isAnimationBlocked = !1), this.endPanSession();
    const { dragPropagation: l } = this.getProps();
    !l && this.openDragLock && (this.openDragLock(), this.openDragLock = null), r && r.setActive("whileDrag", !1);
  }
  /**
   * Clean up the pan session without modifying other drag state.
   * This is used during unmount to ensure event listeners are removed
   * without affecting projection animations or drag locks.
   * @internal
   */
  endPanSession() {
    this.panSession && this.panSession.end(), this.panSession = void 0;
  }
  updateAxis(i, r, l) {
    const { drag: f } = this.getProps();
    if (!l || !zo(i, f, this.currentDirection))
      return;
    const d = this.getAxisMotionValue(i);
    let h = this.originPoint[i] + l[i];
    this.constraints && this.constraints[i] && (h = Ck(h, this.constraints[i], this.elastic[i])), d.set(h);
  }
  resolveConstraints() {
    const { dragConstraints: i, dragElastic: r } = this.getProps(), l = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, f = this.constraints;
    i && ps(i) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : i && l ? this.constraints = zk(l.layoutBox, i) : this.constraints = !1, this.elastic = Vk(r), f !== this.constraints && !ps(i) && l && this.constraints && !this.hasMutatedConstraints && Un((d) => {
      this.constraints !== !1 && this.getAxisMotionValue(d) && (this.constraints[d] = Dk(l.layoutBox[d], this.constraints[d]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: i, onMeasureDragConstraints: r } = this.getProps();
    if (!i || !ps(i))
      return !1;
    const l = i.current, { projection: f } = this.visualElement;
    if (!f || !f.layout)
      return !1;
    f.root && (f.root.scroll = void 0, f.root.updateScroll());
    const d = B3(l, f.root, this.visualElement.getTransformPagePoint());
    let h = Ok(f.layout.layoutBox, d);
    if (r) {
      const m = r(V3(h));
      this.hasMutatedConstraints = !!m, m && (h = Vx(m));
    }
    return h;
  }
  startAnimation(i) {
    const { drag: r, dragMomentum: l, dragElastic: f, dragTransition: d, dragSnapToOrigin: h, onDragTransitionEnd: m } = this.getProps(), y = this.constraints || {}, x = Un((v) => {
      if (!zo(v, r, this.currentDirection))
        return;
      let g = y && y[v] || {};
      (h === !0 || h === v) && (g = { min: 0, max: 0 });
      const w = f ? 200 : 1e6, T = f ? 40 : 1e7, A = {
        type: "inertia",
        velocity: l ? i[v] : 0,
        bounceStiffness: w,
        bounceDamping: T,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...d,
        ...g
      };
      return this.startAxisValueAnimation(v, A);
    });
    return Promise.all(x).then(m);
  }
  startAxisValueAnimation(i, r) {
    const l = this.getAxisMotionValue(i);
    return Bd(this.visualElement, i), l.start(Mh(i, l, 0, r, this.visualElement, !1));
  }
  stopAnimation() {
    Un((i) => this.getAxisMotionValue(i).stop());
  }
  /**
   * Drag works differently depending on which props are provided.
   *
   * - If _dragX and _dragY are provided, we output the gesture delta directly to those motion values.
   * - Otherwise, we apply the delta to the x/y motion values.
   */
  getAxisMotionValue(i) {
    const r = `_drag${i.toUpperCase()}`, f = this.visualElement.getProps()[r];
    return f || this.visualElement.getValue(i, this.visualElement.latestValues[i] ?? 0);
  }
  snapToCursor(i) {
    Un((r) => {
      const { drag: l } = this.getProps();
      if (!zo(r, l, this.currentDirection))
        return;
      const { projection: f } = this.visualElement, d = this.getAxisMotionValue(r);
      if (f && f.layout) {
        const { min: h, max: m } = f.layout.layoutBox[r], y = d.get() || 0;
        d.set(i[r] - He(h, m, 0.5) + y);
      }
    });
  }
  /**
   * When the viewport resizes we want to check if the measured constraints
   * have changed and, if so, reposition the element within those new constraints
   * relative to where it was before the resize.
   */
  scalePositionWithinConstraints() {
    if (!this.visualElement.current)
      return;
    const { drag: i, dragConstraints: r } = this.getProps(), { projection: l } = this.visualElement;
    if (!ps(r) || !l || !this.constraints)
      return;
    this.stopAnimation();
    const f = { x: 0, y: 0 };
    Un((h) => {
      const m = this.getAxisMotionValue(h);
      if (m && this.constraints !== !1) {
        const y = m.get();
        f[h] = Rk({ min: y, max: y }, this.constraints[h]);
      }
    });
    const { transformTemplate: d } = this.visualElement.getProps();
    this.visualElement.current.style.transform = d ? d({}, "") : "none", l.root && l.root.updateScroll(), l.updateLayout(), this.constraints = !1, this.resolveConstraints(), Un((h) => {
      if (!zo(h, i, null))
        return;
      const m = this.getAxisMotionValue(h), { min: y, max: x } = this.constraints[h];
      m.set(He(y, x, f[h]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    Uk.set(this.visualElement, this);
    const i = this.visualElement.current, r = Ll(i, "pointerdown", (x) => {
      const { drag: v, dragListener: g = !0 } = this.getProps(), w = x.target, T = w !== i && m3(w);
      v && g && !T && this.start(x);
    });
    let l;
    const f = () => {
      const { dragConstraints: x } = this.getProps();
      ps(x) && x.current && (this.constraints = this.resolveRefConstraints(), l || (l = Bk(i, x.current, () => this.scalePositionWithinConstraints())));
    }, { projection: d } = this.visualElement, h = d.addEventListener("measure", f);
    d && !d.layout && (d.root && d.root.updateScroll(), d.updateLayout()), ke.read(f);
    const m = Gl(window, "resize", () => this.scalePositionWithinConstraints()), y = d.addEventListener("didUpdate", (({ delta: x, hasLayoutChanged: v }) => {
      this.isDragging && v && (Un((g) => {
        const w = this.getAxisMotionValue(g);
        w && (this.originPoint[g] += x[g].translate, w.set(w.get() + x[g].translate));
      }), this.visualElement.render());
    }));
    return () => {
      m(), r(), h(), y && y(), l && l();
    };
  }
  getProps() {
    const i = this.visualElement.getProps(), { drag: r = !1, dragDirectionLock: l = !1, dragPropagation: f = !1, dragConstraints: d = !1, dragElastic: h = Jd, dragMomentum: m = !0 } = i;
    return {
      ...i,
      drag: r,
      dragDirectionLock: l,
      dragPropagation: f,
      dragConstraints: d,
      dragElastic: h,
      dragMomentum: m
    };
  }
}
function Zy(a) {
  let i = !0;
  return () => {
    if (i) {
      i = !1;
      return;
    }
    a();
  };
}
function Bk(a, i, r) {
  const l = Xd(a, Zy(r)), f = Xd(i, Zy(r));
  return () => {
    l(), f();
  };
}
function zo(a, i, r) {
  return (i === !0 || i === a) && (r === null || r === a);
}
function Hk(a, i = 10) {
  let r = null;
  return Math.abs(a.y) > i ? r = "y" : Math.abs(a.x) > i && (r = "x"), r;
}
class qk extends Ya {
  constructor(i) {
    super(i), this.removeGroupControls = Ot, this.removeListeners = Ot, this.controls = new Lk(i);
  }
  mount() {
    const { dragControls: i } = this.node.getProps();
    i && (this.removeGroupControls = i.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || Ot;
  }
  update() {
    const { dragControls: i } = this.node.getProps(), { dragControls: r } = this.node.prevProps || {};
    i !== r && (this.removeGroupControls(), i && (this.removeGroupControls = i.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const md = (a) => (i, r) => {
  a && ke.update(() => a(i, r), !1, !0);
};
class Yk extends Ya {
  constructor() {
    super(...arguments), this.removePointerDownListener = Ot;
  }
  onPointerDown(i) {
    this.session = new hb(i, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: db(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: i, onPanStart: r, onPan: l, onPanEnd: f } = this.node.getProps();
    return {
      onSessionStart: md(i),
      onStart: md(r),
      onMove: md(l),
      onEnd: (d, h) => {
        delete this.session, f && ke.postRender(() => f(d, h));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Ll(this.node.current, "pointerdown", (i) => this.onPointerDown(i));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let pd = !1;
class Gk extends O.Component {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: i, layoutGroup: r, switchLayoutGroup: l, layoutId: f } = this.props, { projection: d } = i;
    d && (r.group && r.group.add(d), l && l.register && f && l.register(d), pd && d.root.didUpdate(), d.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), d.setOptions({
      ...d.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), Go.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(i) {
    const { layoutDependency: r, visualElement: l, drag: f, isPresent: d } = this.props, { projection: h } = l;
    return h && (h.isPresent = d, i.layoutDependency !== r && h.setOptions({
      ...h.options,
      layoutDependency: r
    }), pd = !0, f || i.layoutDependency !== r || r === void 0 || i.isPresent !== d ? h.willUpdate() : this.safeToRemove(), i.isPresent !== d && (d ? h.promote() : h.relegate() || ke.postRender(() => {
      const m = h.getStack();
      (!m || !m.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: i, layoutAnchor: r } = this.props, { projection: l } = i;
    l && (l.options.layoutAnchor = r, l.root.didUpdate(), js.postRender(() => {
      !l.currentAnimation && l.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: i, layoutGroup: r, switchLayoutGroup: l } = this.props, { projection: f } = i;
    pd = !0, f && (f.scheduleCheckAfterUnmount(), r && r.group && r.group.remove(f), l && l.deregister && l.deregister(f));
  }
  safeToRemove() {
    const { safeToRemove: i } = this.props;
    i && i();
  }
  render() {
    return null;
  }
}
function pb(a) {
  const [i, r] = ab(), l = O.useContext(hh);
  return u.jsx(Gk, { ...a, layoutGroup: l, switchLayoutGroup: O.useContext(ub), isPresent: i, safeToRemove: r });
}
const Xk = {
  pan: {
    Feature: Yk
  },
  drag: {
    Feature: qk,
    ProjectionNode: nb,
    MeasureLayout: pb
  }
};
function Ky(a, i, r) {
  const { props: l } = a;
  a.animationState && l.whileHover && a.animationState.setActive("whileHover", r === "Start");
  const f = "onHover" + r, d = l[f];
  d && ke.postRender(() => d(i, Jl(i)));
}
class $k extends Ya {
  mount() {
    const { current: i } = this.node;
    i && (this.unmount = u3(i, (r, l) => (Ky(this.node, l, "Start"), (f) => Ky(this.node, f, "End"))));
  }
  unmount() {
  }
}
class Zk extends Ya {
  constructor() {
    super(...arguments), this.isActive = !1;
  }
  onFocus() {
    let i = !1;
    try {
      i = this.node.current.matches(":focus-visible");
    } catch {
      i = !0;
    }
    !i || !this.node.animationState || (this.node.animationState.setActive("whileFocus", !0), this.isActive = !0);
  }
  onBlur() {
    !this.isActive || !this.node.animationState || (this.node.animationState.setActive("whileFocus", !1), this.isActive = !1);
  }
  mount() {
    this.unmount = Zl(Gl(this.node.current, "focus", () => this.onFocus()), Gl(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Qy(a, i, r) {
  const { props: l } = a;
  if (a.current instanceof HTMLButtonElement && a.current.disabled)
    return;
  a.animationState && l.whileTap && a.animationState.setActive("whileTap", r === "Start");
  const f = "onTap" + (r === "End" ? "" : r), d = l[f];
  d && ke.postRender(() => d(i, Jl(i)));
}
class Kk extends Ya {
  mount() {
    const { current: i } = this.node;
    if (!i)
      return;
    const { globalTapTarget: r, propagate: l } = this.node.props;
    this.unmount = g3(i, (f, d) => (Qy(this.node, d, "Start"), (h, { success: m }) => Qy(this.node, h, m ? "End" : "Cancel")), {
      useGlobalTarget: r,
      stopPropagation: l?.tap === !1
    });
  }
  unmount() {
  }
}
const Fd = /* @__PURE__ */ new WeakMap(), gd = /* @__PURE__ */ new WeakMap(), Qk = (a) => {
  const i = Fd.get(a.target);
  i && i(a);
}, Pk = (a) => {
  a.forEach(Qk);
};
function Jk({ root: a, ...i }) {
  const r = a || document;
  gd.has(r) || gd.set(r, {});
  const l = gd.get(r), f = JSON.stringify(i);
  return l[f] || (l[f] = new IntersectionObserver(Pk, { root: a, ...i })), l[f];
}
function Fk(a, i, r) {
  const l = Jk(i);
  return Fd.set(a, r), l.observe(a), () => {
    Fd.delete(a), l.unobserve(a);
  };
}
const Wk = {
  some: 0,
  all: 1
};
class Ik extends Ya {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: i = {} } = this.node.getProps(), { root: r, margin: l, amount: f = "some", once: d } = i, h = {
      root: r ? r.current : void 0,
      rootMargin: l,
      threshold: typeof f == "number" ? f : Wk[f]
    }, m = (y) => {
      const { isIntersecting: x } = y;
      if (this.isInView === x || (this.isInView = x, d && !x && this.hasEnteredView))
        return;
      x && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", x);
      const { onViewportEnter: v, onViewportLeave: g } = this.node.getProps(), w = x ? v : g;
      w && w(y);
    };
    this.stopObserver = Fk(this.node.current, h, m);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: i, prevProps: r } = this.node;
    ["amount", "margin", "root"].some(e4(i, r)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function e4({ viewport: a = {} }, { viewport: i = {} } = {}) {
  return (r) => a[r] !== i[r];
}
const t4 = {
  inView: {
    Feature: Ik
  },
  tap: {
    Feature: Kk
  },
  focus: {
    Feature: Zk
  },
  hover: {
    Feature: $k
  }
}, n4 = {
  layout: {
    ProjectionNode: nb,
    MeasureLayout: pb
  }
}, a4 = {
  ...kk,
  ...t4,
  ...Xk,
  ...n4
}, qn = /* @__PURE__ */ wk(a4, Sk);
function i4(a, i, r) {
  O.useInsertionEffect(() => a.on(i, r), [a, i, r]);
}
function Io(a) {
  return typeof window > "u" ? !1 : a ? rx() : Eh();
}
const s4 = 50, Py = () => ({
  current: 0,
  offset: [],
  progress: 0,
  scrollLength: 0,
  targetOffset: 0,
  targetLength: 0,
  containerLength: 0,
  velocity: 0
}), l4 = () => ({
  time: 0,
  x: Py(),
  y: Py()
}), r4 = {
  x: {
    length: "Width",
    position: "Left"
  },
  y: {
    length: "Height",
    position: "Top"
  }
};
function Jy(a, i, r, l) {
  const f = r[i], { length: d, position: h } = r4[i], m = f.current, y = r.time;
  f.current = Math.abs(a[`scroll${h}`]), f.scrollLength = a[`scroll${d}`] - a[`client${d}`], f.offset.length = 0, f.offset[0] = 0, f.offset[1] = f.scrollLength, f.progress = /* @__PURE__ */ Ss(0, f.scrollLength, f.current);
  const x = l - y;
  f.velocity = x > s4 ? 0 : /* @__PURE__ */ gh(f.current - m, x);
}
function o4(a, i, r) {
  Jy(a, "x", i, r), Jy(a, "y", i, r), i.time = r;
}
function c4(a, i) {
  const r = { x: 0, y: 0 };
  let l = a;
  for (; l && l !== i; )
    if (Vl(l))
      r.x += l.offsetLeft, r.y += l.offsetTop, l = l.offsetParent;
    else if (l.tagName === "svg") {
      const f = l.getBoundingClientRect();
      l = l.parentElement;
      const d = l.getBoundingClientRect();
      r.x += f.left - d.left, r.y += f.top - d.top;
    } else if (l instanceof SVGGraphicsElement) {
      const { x: f, y: d } = l.getBBox();
      r.x += f, r.y += d;
      let h = null, m = l.parentNode;
      for (; !h; )
        m.tagName === "svg" && (h = m), m = l.parentNode;
      l = h;
    } else
      break;
  return r;
}
const Wd = {
  start: 0,
  center: 0.5,
  end: 1
};
function Fy(a, i, r = 0) {
  let l = 0;
  if (a in Wd && (a = Wd[a]), typeof a == "string") {
    const f = parseFloat(a);
    a.endsWith("px") ? l = f : a.endsWith("%") ? a = f / 100 : a.endsWith("vw") ? l = f / 100 * document.documentElement.clientWidth : a.endsWith("vh") ? l = f / 100 * document.documentElement.clientHeight : a = f;
  }
  return typeof a == "number" && (l = i * a), r + l;
}
const u4 = [0, 0];
function f4(a, i, r, l) {
  let f = Array.isArray(a) ? a : u4, d = 0, h = 0;
  return typeof a == "number" ? f = [a, a] : typeof a == "string" && (a = a.trim(), a.includes(" ") ? f = a.split(" ") : f = [a, Wd[a] ? a : "0"]), d = Fy(f[0], r, l), h = Fy(f[1], i), d - h;
}
const Cl = {
  Enter: [
    [0, 1],
    [1, 1]
  ],
  Exit: [
    [0, 0],
    [1, 0]
  ],
  Any: [
    [1, 0],
    [0, 1]
  ],
  All: [
    [0, 0],
    [1, 1]
  ]
}, d4 = { x: 0, y: 0 };
function h4(a) {
  return "getBBox" in a && a.tagName !== "svg" ? a.getBBox() : { width: a.clientWidth, height: a.clientHeight };
}
function m4(a, i, r) {
  const { offset: l = Cl.All } = r, { target: f = a, axis: d = "y" } = r, h = d === "y" ? "height" : "width", m = f !== a ? c4(f, a) : d4, y = f === a ? { width: a.scrollWidth, height: a.scrollHeight } : h4(f), x = {
    width: a.clientWidth,
    height: a.clientHeight
  };
  i[d].offset.length = 0;
  let v = !i[d].interpolate;
  const g = l.length;
  for (let w = 0; w < g; w++) {
    const T = f4(l[w], x[h], y[h], m[d]);
    !v && T !== i[d].interpolatorOffsets[w] && (v = !0), i[d].offset[w] = T;
  }
  v && (i[d].interpolate = jh(i[d].offset, nx(l), { clamp: !1 }), i[d].interpolatorOffsets = [...i[d].offset]), i[d].progress = Sn(0, 1, i[d].interpolate(i[d].current));
}
function p4(a, i = a, r) {
  if (r.x.targetOffset = 0, r.y.targetOffset = 0, i !== a) {
    let l = i;
    for (; l && l !== a; )
      r.x.targetOffset += l.offsetLeft, r.y.targetOffset += l.offsetTop, l = l.offsetParent;
  }
  r.x.targetLength = i === a ? i.scrollWidth : i.clientWidth, r.y.targetLength = i === a ? i.scrollHeight : i.clientHeight, r.x.containerLength = a.clientWidth, r.y.containerLength = a.clientHeight;
}
function g4(a, i, r, l = {}) {
  return {
    measure: (f) => {
      p4(a, l.target, r), o4(a, r, f), (l.offset || l.target) && m4(a, r, l);
    },
    notify: () => i(r)
  };
}
const hs = /* @__PURE__ */ new WeakMap(), Wy = /* @__PURE__ */ new WeakMap(), vd = /* @__PURE__ */ new WeakMap(), Iy = /* @__PURE__ */ new WeakMap(), Oo = /* @__PURE__ */ new WeakMap(), e1 = (a) => a === document.scrollingElement ? window : a;
function gb(a, { container: i = document.scrollingElement, trackContentSize: r = !1, ...l } = {}) {
  if (!i)
    return Ot;
  let f = vd.get(i);
  f || (f = /* @__PURE__ */ new Set(), vd.set(i, f));
  const d = l4(), h = g4(i, a, d, l);
  if (f.add(h), !hs.has(i)) {
    const y = () => {
      for (const w of f)
        w.measure(ct.timestamp);
      ke.preUpdate(x);
    }, x = () => {
      for (const w of f)
        w.notify();
    }, v = () => ke.read(y);
    hs.set(i, v);
    const g = e1(i);
    window.addEventListener("resize", v), i !== document.documentElement && Wy.set(i, Xd(i, v)), g.addEventListener("scroll", v), v();
  }
  if (r && !Oo.has(i)) {
    const y = hs.get(i), x = {
      width: i.scrollWidth,
      height: i.scrollHeight
    };
    Iy.set(i, x);
    const v = () => {
      const w = i.scrollWidth, T = i.scrollHeight;
      (x.width !== w || x.height !== T) && (y(), x.width = w, x.height = T);
    }, g = ke.read(v, !0);
    Oo.set(i, g);
  }
  const m = hs.get(i);
  return ke.read(m, !1, !0), () => {
    sn(m);
    const y = vd.get(i);
    if (!y || (y.delete(h), y.size))
      return;
    const x = hs.get(i);
    hs.delete(i), x && (e1(i).removeEventListener("scroll", x), Wy.get(i)?.(), window.removeEventListener("resize", x));
    const v = Oo.get(i);
    v && (sn(v), Oo.delete(i)), Iy.delete(i);
  };
}
const v4 = [
  [Cl.Enter, "entry"],
  [Cl.Exit, "exit"],
  [Cl.Any, "cover"],
  [Cl.All, "contain"]
], t1 = {
  start: 0,
  end: 1
};
function y4(a) {
  const i = a.trim().split(/\s+/);
  if (i.length !== 2)
    return;
  const r = t1[i[0]], l = t1[i[1]];
  if (!(r === void 0 || l === void 0))
    return [r, l];
}
function x4(a) {
  if (a.length !== 2)
    return;
  const i = [];
  for (const r of a)
    if (Array.isArray(r))
      i.push(r);
    else if (typeof r == "string") {
      const l = y4(r);
      if (!l)
        return;
      i.push(l);
    } else
      return;
  return i;
}
function b4(a, i) {
  const r = x4(a);
  if (!r)
    return !1;
  for (let l = 0; l < 2; l++) {
    const f = r[l], d = i[l];
    if (f[0] !== d[0] || f[1] !== d[1])
      return !1;
  }
  return !0;
}
function Gh(a) {
  if (!a)
    return { rangeStart: "contain 0%", rangeEnd: "contain 100%" };
  for (const [i, r] of v4)
    if (b4(a, i))
      return { rangeStart: `${r} 0%`, rangeEnd: `${r} 100%` };
}
const n1 = /* @__PURE__ */ new Map();
function a1(a) {
  const i = { value: 0 }, r = gb((l) => {
    i.value = l[a.axis].progress * 100;
  }, a);
  return { currentTime: i, cancel: r };
}
function vb({ source: a, container: i, ...r }) {
  const { axis: l } = r;
  a && (i = a);
  let f = n1.get(i);
  f || (f = /* @__PURE__ */ new Map(), n1.set(i, f));
  const d = r.target ?? "self";
  let h = f.get(d);
  h || (h = {}, f.set(d, h));
  const m = l + (r.offset ?? []).join(",");
  return h[m] || (r.target && Io(r.target) ? Gh(r.offset) ? h[m] = new ViewTimeline({
    subject: r.target,
    axis: l
  }) : h[m] = a1({
    container: i,
    ...r
  }) : Io() ? h[m] = new ScrollTimeline({
    source: i,
    axis: l
  }) : h[m] = a1({
    container: i,
    ...r
  })), h[m];
}
function w4(a, i) {
  const r = vb(i), l = i.target ? Gh(i.offset) : void 0, f = i.target ? Io(i.target) && !!l : Io();
  return a.attachTimeline({
    timeline: f ? r : void 0,
    ...l && f && {
      rangeStart: l.rangeStart,
      rangeEnd: l.rangeEnd
    },
    observe: (d) => (d.pause(), Cx((h) => {
      d.time = d.iterationDuration * h;
    }, r))
  });
}
function S4(a) {
  return a && (a.target || a.offset);
}
function T4(a) {
  return a.length === 2;
}
function j4(a, i) {
  return T4(a) || S4(i) ? gb((r) => {
    a(r[i.axis].progress, r);
  }, i) : Cx(a, vb(i));
}
function yb(a, { axis: i = "y", container: r = document.scrollingElement, ...l } = {}) {
  if (!r)
    return Ot;
  const f = { axis: i, container: r, ...l };
  return typeof a == "function" ? j4(a, f) : w4(a, f);
}
const N4 = () => ({
  scrollX: yn(0),
  scrollY: yn(0),
  scrollXProgress: yn(0),
  scrollYProgress: yn(0)
}), xs = (a) => a ? !a.current : !1;
function i1(a, i, r, l) {
  return {
    // Refs attach child-first; defer so target.current is populated
    // before scroll() reads it.
    factory: (f) => {
      let d;
      const h = () => {
        if (xs(r) || xs(l)) {
          js.read(h);
          return;
        }
        d = yb(f, {
          ...i,
          axis: a,
          container: r?.current || void 0,
          target: l?.current || void 0
        });
      };
      return js.read(h), () => {
        kx(h), d?.();
      };
    },
    times: [0, 1],
    keyframes: [0, 1],
    ease: (f) => f,
    duration: 1
  };
}
function k4(a, i) {
  return typeof window > "u" ? !1 : a ? rx() && !!Gh(i) : Eh();
}
function A4({ container: a, target: i, ...r } = {}) {
  const l = ks(N4);
  k4(i, r.offset) && (l.scrollXProgress.accelerate = i1("x", r, a, i), l.scrollYProgress.accelerate = i1("y", r, a, i));
  const f = O.useRef(null), d = O.useRef(!1), h = O.useCallback(() => (f.current = yb((m, { x: y, y: x }) => {
    l.scrollX.set(y.current), l.scrollXProgress.set(y.progress), l.scrollY.set(x.current), l.scrollYProgress.set(x.progress);
  }, {
    ...r,
    container: a?.current || void 0,
    target: i?.current || void 0
  }), () => {
    f.current?.();
  }), [a, i, JSON.stringify(r.offset)]);
  return $l(() => {
    if (d.current = !1, xs(a) || xs(i)) {
      d.current = !0;
      return;
    } else
      return h();
  }, [h]), O.useEffect(() => {
    if (!d.current)
      return;
    let m;
    const y = () => {
      const x = xs(a), v = xs(i);
      !x && !v && (m = h());
    };
    return js.read(y), () => {
      kx(y), m?.();
    };
  }, [h]), l;
}
function xb(a) {
  const i = ks(() => yn(a)), { isStatic: r } = O.useContext(Pl);
  if (r) {
    const [, l] = O.useState(a);
    O.useEffect(() => i.on("change", l), []);
  }
  return i;
}
function bb(a, i) {
  const r = xb(i()), l = () => r.set(i());
  return l(), $l(() => {
    const f = () => ke.preRender(l, !1, !0), d = a.map((h) => h.on("change", f));
    return () => {
      d.forEach((h) => h()), sn(l);
    };
  }), r;
}
function E4(a) {
  Dl.current = [], a();
  const i = bb(Dl.current, a);
  return Dl.current = void 0, i;
}
function _4(a, i, r, l) {
  if (typeof a == "function")
    return E4(a);
  const d = k3(i, r, l), h = Array.isArray(a) ? s1(a, d) : s1([a], ([y]) => d(y)), m = Array.isArray(a) ? void 0 : a.accelerate;
  return m && !m.isTransformed && typeof i != "function" && Array.isArray(r) && l?.clamp !== !1 && (h.accelerate = {
    ...m,
    times: i,
    keyframes: r,
    isTransformed: !0
  }), h;
}
function s1(a, i) {
  const r = ks(() => []);
  return bb(a, () => {
    r.length = 0;
    const l = a.length;
    for (let f = 0; f < l; f++)
      r[f] = a[f].get();
    return i(r);
  });
}
function M4(a, i = {}) {
  const { isStatic: r } = O.useContext(Pl), l = () => it(a) ? a.get() : a;
  if (r)
    return _4(l);
  const f = xb(l());
  return O.useInsertionEffect(() => A3(f, a, i), [f, JSON.stringify(i)]), f;
}
function C4(a, i = {}) {
  return M4(a, { type: "spring", ...i });
}
function Ha(a, i = 1) {
  if (a == null) return "—";
  const r = Math.abs(a), l = ["B", "KB", "MB", "GB", "TB", "PB"];
  let f = 0, d = a;
  for (; r >= 1024 ** (f + 1) && f < l.length - 1; )
    d = a / 1024 ** (f + 1), f += 1;
  return `${d.toFixed(f === 0 ? 0 : i)} ${l[f]}`;
}
function ge(a, i = 1) {
  return a == null || !Number.isFinite(a) ? "—" : a.toFixed(i);
}
function ws(a, i = 0) {
  return a == null ? "—" : `${a.toFixed(i)}%`;
}
function z4(a) {
  if (!a) return "—";
  const i = typeof a == "number" ? new Date(a * 1e3) : new Date(a);
  return Number.isNaN(i.getTime()) ? String(a) : i.toLocaleString([], { month: "short", day: "2-digit", hour12: !1 }).replace(",", "");
}
function xi(a, i = Date.now() / 1e3) {
  if (!a) return "never";
  const r = Math.max(0, i - a);
  return r < 2 ? "now" : r < 60 ? `${r.toFixed(0)}s ago` : r < 3600 ? `${(r / 60).toFixed(0)}m ago` : r < 86400 ? `${(r / 3600).toFixed(1)}h ago` : `${(r / 86400).toFixed(1)}d ago`;
}
const ec = {
  thermal_warn: 70,
  thermal_crit: 88,
  vram_warn: 85,
  vram_crit: 97,
  util_warn: 90,
  util_crit: 99.5,
  power_warn: 300,
  power_crit: 400,
  mem_warn: 80,
  mem_crit: 93,
  swap_warn: 40,
  swap_crit: 80,
  load_warn: 0.85,
  load_crit: 1.25,
  disk_warn: 80,
  disk_crit: 90,
  fan_crit_low_rpm: 400,
  uptime_warn_low: 600
};
let Id = { ...ec };
function O4(a) {
  Id = { ...ec, ...a ?? {} };
}
const R4 = [
  ["thermal_warn", "thermal_crit"],
  ["vram_warn", "vram_crit"],
  ["util_warn", "util_crit"],
  ["power_warn", "power_crit"],
  ["mem_warn", "mem_crit"],
  ["swap_warn", "swap_crit"],
  ["load_warn", "load_crit"],
  ["disk_warn", "disk_crit"]
];
function eh(a) {
  const i = R4.find(([f]) => f === a), r = a, l = i?.[1] ?? a;
  return {
    warn: Id[r] ?? ec[r],
    crit: Id[l] ?? ec[l]
  };
}
function wb(a, i, r) {
  return a == null || Number.isNaN(a) ? "idle" : a >= r ? "crit" : a >= i ? "warn" : "ok";
}
function Ms(a, i) {
  const { warn: r, crit: l } = eh(i);
  return wb(a, r, l);
}
const sa = (a) => Ms(a, "thermal_warn"), Bl = (a) => Ms(a, "util_warn"), D4 = (a) => Ms(a, "mem_warn"), Sb = (a) => Ms(a, "disk_warn"), V4 = (a) => Ms(a, "vram_warn"), U4 = (a) => Ms(a, "power_warn"), L4 = (a, i, r) => wb(a, i ?? eh("thermal_warn").warn, r ?? eh("thermal_crit").crit);
function B4(a) {
  return a === "crit" ? "crit" : a === "warn" ? "warn" : "ok";
}
const an = {
  ok: "var(--c-ok)",
  warn: "var(--c-warn)",
  crit: "var(--c-crit)",
  idle: "var(--c-idle)",
  live: "var(--c-live)"
}, yd = {
  ok: "LIVE",
  // `unavailable` alone does not mean the tool is absent — see
  // collectorStatusLabel for the reason-aware wording.
  unavailable: "NO DATA",
  error: "ERROR",
  stale: "STALE",
  unauthorized: "UNAUTHORIZED"
}, H4 = {
  tool_missing: "TOOL MISSING",
  endpoint_unreachable: "HOST DOWN",
  not_configured: "NOT CONFIGURED",
  no_data_yet: "NO AGENT YET"
};
function la(a, i) {
  return a === "unavailable" ? i && H4[i] || yd.unavailable : yd[a ?? ""] ?? yd.unavailable;
}
const q4 = {
  tool_missing: "Tool not installed",
  endpoint_unreachable: "Host unreachable",
  not_configured: "Not configured",
  no_data_yet: "No agent data yet"
};
function Y4(a, i) {
  return a === "unavailable" ? i && q4[i] || "No data available" : a === "stale" ? "Stale feed" : a === "unauthorized" ? "Not authorized" : "Collection error";
}
function cc(a, i) {
  switch (a) {
    case "ok":
      return "live";
    case "stale":
      return "warn";
    case "unavailable":
      return i === "endpoint_unreachable" ? "crit" : i === "not_configured" || i === "no_data_yet" ? "warn" : "idle";
    case "unauthorized":
      return "warn";
    case "error":
      return "crit";
    default:
      return "idle";
  }
}
function G4(a) {
  return a.replace(/[_-]/g, " ").replace(/\b\w/g, (i) => i.toUpperCase());
}
const th = { container: null, scrollable: !1 }, Tb = O.createContext(th);
function X4(a) {
  const [i, r] = O.useState(th);
  return O.useEffect(() => {
    const l = () => {
      const h = a.current;
      if (!h) {
        r(th);
        return;
      }
      let m = h.parentElement;
      for (; m && m !== document.body; ) {
        const y = getComputedStyle(m);
        if (/(auto|scroll)/.test(y.overflowY) && m.scrollHeight > m.clientHeight + 8) {
          r({ container: m, scrollable: !0 });
          return;
        }
        m = m.parentElement;
      }
      r({
        container: null,
        scrollable: document.documentElement.scrollHeight > document.documentElement.clientHeight + 8
      });
    };
    l();
    const f = () => l();
    window.addEventListener("resize", f);
    const d = typeof ResizeObserver == "function" ? new ResizeObserver(f) : null;
    return d && a.current && d.observe(a.current), () => {
      window.removeEventListener("resize", f), d?.disconnect();
    };
  }, [a]), i;
}
function $4() {
  return O.useContext(Tb);
}
function bn({
  points: a,
  height: i = 46,
  min: r,
  max: l,
  tone: f = "live",
  fill: d = !0,
  strokeWidth: h = 1.5,
  showDot: m = !0,
  className: y = ""
}) {
  const x = O.useRef(null), v = O.useRef(null), [g, w] = O.useState(260);
  return O.useEffect(() => {
    const T = v.current;
    if (!T) return;
    const A = new ResizeObserver((N) => {
      const C = N[0]?.contentRect.width ?? 0;
      C > 0 && w(Math.round(C));
    });
    return A.observe(T), () => A.disconnect();
  }, []), O.useEffect(() => {
    const T = x.current;
    if (!T) return;
    const A = Math.min(window.devicePixelRatio || 1, 2.5);
    T.width = Math.max(1, Math.floor(g * A)), T.height = Math.floor(i * A);
    const N = T.getContext("2d");
    if (!N) return;
    N.setTransform(A, 0, 0, A, 0, 0), N.clearRect(0, 0, g, i);
    const C = a.map((Q) => Q[1]);
    if (C.length < 2) {
      N.strokeStyle = "color-mix(in oklab, " + an[f] + " 30%, transparent)", N.lineWidth = 1, N.beginPath(), N.moveTo(2, i / 2), N.lineTo(g - 2, i / 2), N.stroke();
      return;
    }
    const V = r ?? Math.min(...C), q = l ?? Math.max(...C), U = q === V ? V + 1 : q, H = Math.max(2, i * 0.12), Z = i - H * 2, G = (Q) => Q / (C.length - 1) * (g - 2) + 1, K = (Q) => H + Z - (Q - V) / (U - V) * Z, Y = T.closest(".wp-root") ?? document.documentElement, ae = getComputedStyle(Y).getPropertyValue(
      f === "live" ? "--c-live" : f === "ok" ? "--c-ok" : f === "warn" ? "--c-warn" : f === "crit" ? "--c-crit" : "--c-idle"
    ).trim() || an[f];
    if (d && (N.beginPath(), N.moveTo(G(0), i), C.forEach((Q, ce) => N.lineTo(G(ce), K(Q))), N.lineTo(G(C.length - 1), i), N.closePath(), N.fillStyle = l1(ae, 0.12), N.fill()), N.beginPath(), C.forEach((Q, ce) => ce ? N.lineTo(G(ce), K(Q)) : N.moveTo(G(ce), K(Q))), N.strokeStyle = ae, N.lineWidth = h, N.lineJoin = "round", N.lineCap = "round", N.stroke(), m) {
      const Q = G(C.length - 1), ce = K(C[C.length - 1]);
      N.beginPath(), N.arc(Q, ce, 2.2, 0, Math.PI * 2), N.fillStyle = ae, N.fill(), N.beginPath(), N.arc(Q, ce, 4.6, 0, Math.PI * 2), N.strokeStyle = l1(ae, 0.22), N.lineWidth = 1, N.stroke();
    }
  }, [a, g, i, r, l, f, d, h, m]), /* @__PURE__ */ u.jsx("div", { ref: v, className: `relative w-full ${y}`, style: { height: i }, children: /* @__PURE__ */ u.jsx("canvas", { ref: x, style: { width: "100%", height: i }, "aria-hidden": !0 }) });
}
function l1(a, i) {
  const r = a.trim();
  if (r.startsWith("#")) {
    const l = r.slice(1), f = l.length === 3 ? l.split("").map((y) => y + y).join("") : l, d = parseInt(f.slice(0, 2), 16), h = parseInt(f.slice(2, 4), 16), m = parseInt(f.slice(4, 6), 16);
    return `rgba(${d}, ${h}, ${m}, ${i})`;
  }
  if (r.startsWith("rgb")) {
    const l = r.match(/[\d.]+/g);
    if (l && l.length >= 3) return `rgba(${l[0]}, ${l[1]}, ${l[2]}, ${i})`;
  }
  return r;
}
function jb({
  value: a,
  max: i,
  label: r,
  unit: l = "",
  /* the SVG is drawn in this coordinate space but rendered with a clamped
     CSS width, so a 340px pane's single column never gets a 132px ring it
     cannot hold — the ring shrinks with the surface, the numbers stay legible */
  size: f = 132,
  tone: d,
  digits: h = 1,
  sublabel: m,
  arcSpan: y = 0.74
}) {
  const x = d ?? "live", v = f / 2 - 11, g = f / 2, w = f / 2, T = 90 + 360 * (1 - y) / 2, A = 360 * y, N = Math.max(0, Math.min(1, i > 0 ? a / i : 0)), C = 10, V = (H, Z) => {
    const G = (H - 90) * Math.PI / 180, K = (Z - 90) * Math.PI / 180, Y = g + v * Math.cos(G), ae = w + v * Math.sin(G), Q = g + v * Math.cos(K), ce = w + v * Math.sin(K), $ = Z - H > 180 ? 1 : 0;
    return `M ${Y} ${ae} A ${v} ${v} 0 ${$} 1 ${Q} ${ce}`;
  }, q = O.useMemo(() => `g-${Math.random().toString(36).slice(2, 8)}`, []), U = an[x];
  return /* @__PURE__ */ u.jsxs("div", { className: "flex flex-col items-center gap-2", children: [
    "/* the coordinate space is fixed (so the arc geometry is stable across renders), but the rendered box is clamped to the surface it sits in */",
    /* @__PURE__ */ u.jsxs(
      "div",
      {
        className: "relative",
        style: { width: "min(100%, var(--wp-gauge-size, 132px))", aspectRatio: "1" },
        children: [
          "/* a flat recessed well, no inner highlight */",
          /* @__PURE__ */ u.jsx("div", { className: "absolute inset-[10%] rounded-full neu-inset" }),
          /* @__PURE__ */ u.jsxs(
            "svg",
            {
              width: "100%",
              height: "100%",
              viewBox: `0 0 ${f} ${f}`,
              className: "relative",
              preserveAspectRatio: "none",
              children: [
                /* @__PURE__ */ u.jsx("defs", { children: /* @__PURE__ */ u.jsxs("linearGradient", { id: q, x1: "0", y1: "0", x2: "1", y2: "1", children: [
                  /* @__PURE__ */ u.jsx("stop", { offset: "0%", stopColor: U, stopOpacity: "0.55" }),
                  /* @__PURE__ */ u.jsx("stop", { offset: "100%", stopColor: U })
                ] }) }),
                /* @__PURE__ */ u.jsx(
                  "path",
                  {
                    d: V(T, T + A),
                    fill: "none",
                    stroke: "var(--track)",
                    strokeWidth: C,
                    strokeLinecap: "round"
                  }
                ),
                /* @__PURE__ */ u.jsx(
                  qn.path,
                  {
                    d: V(T, T + A),
                    fill: "none",
                    stroke: `url(#${q})`,
                    strokeWidth: C,
                    strokeLinecap: "round",
                    initial: { pathLength: 0 },
                    animate: { pathLength: N },
                    transition: { type: "spring", stiffness: 52, damping: 18 }
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ u.jsxs("div", { className: "absolute inset-0 flex flex-col items-center justify-center", children: [
            /* @__PURE__ */ u.jsxs("span", { className: "kpi text-[1.55rem]", style: { color: "var(--ink)" }, children: [
              Number.isFinite(a) ? a.toFixed(h) : "—",
              /* @__PURE__ */ u.jsx("span", { className: "ml-0.5 text-[0.7rem] font-bold", style: { color: "var(--ink-3)" }, children: l })
            ] }),
            m && /* @__PURE__ */ u.jsx("span", { className: "label mt-0.5", children: m })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ u.jsx("span", { className: "label text-center", children: r })
  ] });
}
function qa({
  value: a,
  max: i = 100,
  tone: r = "live",
  height: l = 8,
  label: f,
  right: d
}) {
  const h = Math.max(0, Math.min(1, i > 0 ? a / i : 0));
  return /* @__PURE__ */ u.jsxs("div", { className: "w-full", children: [
    (f || d) && /* @__PURE__ */ u.jsxs("div", { className: "mb-1 flex items-baseline justify-between gap-2", children: [
      f && /* @__PURE__ */ u.jsx("span", { className: "label", children: f }),
      d && /* @__PURE__ */ u.jsx("span", { className: "num text-[0.7rem] font-bold ink-3", children: d })
    ] }),
    /* @__PURE__ */ u.jsx("div", { className: "neu-track w-full", style: { height: l }, children: /* @__PURE__ */ u.jsx(
      qn.div,
      {
        className: "h-full rounded-full",
        style: {
          background: `linear-gradient(90deg, color-mix(in oklab, ${an[r]} 60%, transparent), ${an[r]})`
        },
        animate: { width: `${h * 100}%` },
        transition: { type: "spring", stiffness: 55, damping: 20 }
      }
    ) })
  ] });
}
function Pe({
  tone: a,
  text: i,
  pulse: r = !1
}) {
  return /* @__PURE__ */ u.jsxs(
    "span",
    {
      className: "wp-pill",
      style: {
        color: an[a],
        /* tinted hairline: the accent is the border, not a filled box */
        borderColor: `color-mix(in oklab, ${an[a]} 45%, var(--hairline))`,
        background: "color-mix(in oklab, var(--track) 80%, transparent)"
      },
      children: [
        /* @__PURE__ */ u.jsx(
          "span",
          {
            className: `h-1.5 w-1.5 rounded-full ${r ? "live-dot" : ""}`,
            style: { background: an[a] }
          }
        ),
        i
      ]
    }
  );
}
function Zt({
  children: a,
  span: i,
  className: r = "",
  /* entrance stagger, in seconds — mapped to the animation-range end so
     the reveal cascades down the grid without any JS delay */
  delay: l = 0,
  id: f
}) {
  const d = Math.min(70, 28 + l * 120), m = $4().scrollable ? "wp-rise--scroll" : "wp-rise--mount", y = O.useRef(!1), x = O.useRef(null);
  return O.useEffect(() => {
    const v = x.current;
    if (!v) return;
    const g = () => {
      y.current || (y.current = !0, v.classList.add("is-settled"));
    };
    typeof v.addEventListener == "function" && (v.addEventListener("animationend", g), v.addEventListener("animationfinish", g));
    const w = setTimeout(g, 720);
    return () => {
      clearTimeout(w), typeof v.removeEventListener == "function" && (v.removeEventListener("animationend", g), v.removeEventListener("animationfinish", g));
    };
  }, [m]), /* @__PURE__ */ u.jsx(
    "div",
    {
      id: f,
      className: `neu wp-card wp-rise ${m} ${i ?? ""} ${r}`,
      style: { "--wp-rise-to": `${d}%`, "--wp-rise-delay": `${l * 1e3}ms` },
      ref: x,
      children: a
    }
  );
}
function bi({
  title: a,
  icon: i,
  right: r,
  kicker: l
}) {
  return /* @__PURE__ */ u.jsxs("div", { className: "mb-5 flex items-start justify-between gap-4", children: [
    /* @__PURE__ */ u.jsxs("div", { className: "flex items-start gap-3", children: [
      i && /* @__PURE__ */ u.jsx(
        "span",
        {
          className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-[13px] neu-tile",
          style: { color: "var(--c-live)" },
          children: i
        }
      ),
      /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ u.jsx("h3", { className: "card-title", children: a }),
        l && /* @__PURE__ */ u.jsx("p", { className: "kicker mt-1", children: l })
      ] })
    ] }),
    r
  ] });
}
function wi({
  status: a,
  source: i,
  message: r,
  attempted: l,
  reason: f
}) {
  if (a === "ok") return null;
  const d = cc(a, f);
  return /* @__PURE__ */ u.jsxs("div", { className: "mt-4 flex flex-col gap-2", children: [
    /* @__PURE__ */ u.jsxs(
      "div",
      {
        className: "flex items-start gap-3 rounded-[14px] p-3.5 neu-inset",
        children: [
          /* @__PURE__ */ u.jsx("span", { className: "mt-0.5 h-2 w-2 shrink-0 rounded-full", style: { background: an[d] } }),
          /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ u.jsx("p", { className: "text-[0.72rem] font-extrabold uppercase tracking-[0.11em]", style: { color: an[d] }, children: Y4(a, f) }),
            /* @__PURE__ */ u.jsx("p", { className: "mt-1 break-words text-[0.8rem] font-bold", style: { color: "var(--ink-2)" }, children: r || "no data returned" })
          ] })
        ]
      }
    ),
    l && l.length > 0 && /* @__PURE__ */ u.jsxs("details", { className: "text-[0.68rem] font-bold ink-3", children: [
      /* @__PURE__ */ u.jsx("summary", { className: "cursor-pointer select-none", children: "commands attempted" }),
      /* @__PURE__ */ u.jsx("ul", { className: "mt-1.5 space-y-1 pl-1", children: l.slice(0, 8).map((h, m) => /* @__PURE__ */ u.jsxs("li", { className: "truncate font-mono normal-case", children: [
        "$ ",
        h
      ] }, m)) })
    ] }),
    i && /* @__PURE__ */ u.jsxs("p", { className: "label mt-0.5", children: [
      "source: ",
      i
    ] })
  ] });
}
function nh({
  value: a,
  unit: i,
  label: r,
  tone: l,
  hint: f
}) {
  return /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
    "/* the callout size is a custom property the card's own container query shrinks on a narrow surface, so a 340px pane never renders a 1.45rem number that overflows its column */",
    /* @__PURE__ */ u.jsxs(
      "p",
      {
        className: "kpi",
        style: {
          color: l ? an[l] : "var(--ink)",
          fontSize: "var(--wp-kpi-size, 1.45rem)"
        },
        children: [
          a,
          i && /* @__PURE__ */ u.jsx("span", { className: "ml-1 text-[0.7rem] font-bold", style: { color: "var(--ink-3)" }, children: i })
        ]
      }
    ),
    /* @__PURE__ */ u.jsx("p", { className: "label mt-1 truncate", children: r }),
    f && /* @__PURE__ */ u.jsx("p", { className: "num mt-0.5 text-[0.68rem] font-bold ink-3", children: f })
  ] });
}
function Z4({
  tabs: a,
  active: i,
  onPick: r
}) {
  return /* @__PURE__ */ u.jsx("div", { className: "wp-tab-scroll", role: "tablist", "aria-label": "dashboard views", children: /* @__PURE__ */ u.jsx("div", { className: "wp-tab-group", children: a.map((l) => {
    const f = l.id === i;
    return /* @__PURE__ */ u.jsxs(
      "button",
      {
        role: "tab",
        "aria-selected": f,
        onClick: () => r(l.id),
        "aria-controls": `wp-pane-${l.id}`,
        className: `wp-tab ${f ? "is-active" : ""}`,
        style: { color: f ? "var(--ink)" : "var(--ink-2)" },
        children: [
          /* @__PURE__ */ u.jsx("span", { children: l.label }),
          l.badge && /* @__PURE__ */ u.jsx(
            "span",
            {
              className: `wp-tab-badge ${l.badgeTone === "crit" ? "is-crit" : l.badgeTone === "warn" ? "is-warn" : ""}`,
              children: l.badge
            }
          )
        ]
      },
      l.id
    );
  }) }) });
}
function ms({
  id: a,
  active: i,
  children: r
}) {
  return i ? /* @__PURE__ */ u.jsxs("div", { id: `wp-pane-${a}`, className: "wp-pane", role: "tabpanel", children: [
    " ",
    r,
    " "
  ] }) : null;
}
const r1 = 1400;
class K4 {
  nodes = [];
  nodesVersion = 0;
  slices = {};
  link = "connecting";
  linkVersion = 0;
  lastTickAt = 0;
  tickSeconds = 1.5;
  historySeconds = 1800;
  windowSeconds = 900;
  backfillSeconds = 86400;
  clients = 0;
  /** enabled vs reporting node counts, as measured by the backend on the last tick */
  coverage = null;
  /** node id -> server-evaluated health (worst severity + fired rules) */
  health = {};
  healthVersion = 0;
  /** coarse-ring bucket width the server reported (0 until it says) */
  coarseSeconds = 0;
  /** thresholds published by the collector; the UI never hardcodes its own */
  thresholds = {};
  /** which ring the current window was served from */
  resolution = "full";
  listeners = /* @__PURE__ */ new Set();
  timer;
  subscribe = (i) => (this.listeners.add(i), () => this.listeners.delete(i));
  emit() {
    for (const i of this.listeners) i();
  }
  setWindow(i) {
    this.windowSeconds = i, this.trim(), this.recomputeSummaries();
  }
  setNodes(i) {
    this.nodes = i, this.nodesVersion += 1, this.emit();
  }
  slice(i) {
    return this.slices[i] || (this.slices[i] = {
      snapshot: null,
      history: /* @__PURE__ */ new Map(),
      latest: {},
      summary: {},
      version: 0
    }), this.slices[i];
  }
  applyHello(i) {
    this.tickSeconds = i.tick_seconds ?? this.tickSeconds, this.historySeconds = i.history_seconds ?? this.historySeconds, this.backfillSeconds = i.backfill_seconds ?? this.backfillSeconds, this.coarseSeconds = i.coarse_seconds ?? this.coarseSeconds, i.window && (this.windowSeconds = i.window);
    for (const [r, l] of Object.entries(i.backfill ?? {})) {
      const f = this.slice(r);
      l.snapshot && (f.snapshot = l.snapshot), l.resolution && (this.resolution = l.resolution);
      for (const [h, m] of Object.entries(l.points ?? {}))
        m.length && f.history.set(h, m.map((y) => [y[0], y[1]]));
      f.summary = l.summary ?? {};
      const d = /* @__PURE__ */ new Map();
      for (const [h, m] of f.history) m.length && d.set(h, m[m.length - 1]);
      f.latest = Object.fromEntries(d), f.version += 1;
    }
    this.link = "open", this.linkVersion += 1, this.emit();
  }
  applyTick(i) {
    this.lastTickAt = Date.now() / 1e3, this.clients = i.clients ?? this.clients, i.coverage && (this.coverage = i.coverage), this.tickSeconds = i.tick_seconds ?? this.tickSeconds, i.health && (this.health = i.health, this.healthVersion += 1), i.thresholds && (this.thresholds = i.thresholds, O4(i.thresholds));
    const r = this.lastTickAt;
    for (const [l, f] of Object.entries(i.snapshots ?? {})) {
      const d = this.slice(l);
      d.snapshot = f;
      const h = i.series?.[l] ?? {};
      for (const [y, x] of Object.entries(h)) {
        const v = d.history.get(y);
        v ? v[v.length - 1]?.[0] !== x[0] && (v.push(x), v.length > r1 && v.splice(0, v.length - r1)) : d.history.set(y, [x]);
      }
      d.latest = h;
      const m = r - this.windowSeconds;
      for (const [y, x] of d.history)
        if (x.length && x[0][0] < m) {
          const v = x.filter((g) => g[0] >= m);
          d.history.set(y, v);
        }
      d.version += 1;
    }
    this.emit();
  }
  trim() {
    const i = Date.now() / 1e3 - this.windowSeconds;
    for (const r of Object.values(this.slices)) {
      for (const [l, f] of r.history)
        f.length && f[0][0] < i && r.history.set(l, f.filter((d) => d[0] >= i));
      r.version += 1;
    }
  }
  recomputeSummaries() {
    for (const i of Object.values(this.slices)) {
      const r = {};
      for (const [l, f] of i.history) {
        if (!f.length) continue;
        let d = 1 / 0, h = -1 / 0, m = 0;
        for (const y of f)
          y[1] < d && (d = y[1]), y[1] > h && (h = y[1]), m += y[1];
        r[l] = {
          min: d,
          max: h,
          avg: m / f.length,
          last: f[f.length - 1][1],
          samples: f.length
        };
      }
      i.summary = r, i.version += 1;
    }
    this.emit();
  }
  setLink(i) {
    this.link = i, this.linkVersion += 1, this.emit();
  }
  startStalenessTimer() {
    this.timer || (this.timer = window.setInterval(() => {
      this.lastTickAt && Date.now() / 1e3 - this.lastTickAt > 12 && this.setLink("reconnecting");
    }, 2e3));
  }
  stopStalenessTimer() {
    this.timer && window.clearInterval(this.timer), this.timer = void 0;
  }
  /** Drop every buffered frame. Hosts that remount repeatedly use this so a
   *  new mount never renders telemetry from a closed connection. */
  reset() {
    this.stopStalenessTimer(), this.nodes = [], this.nodesVersion += 1, this.slices = {}, this.link = "connecting", this.lastTickAt = 0, this.clients = 0, this.health = {}, this.resolution = "full", this.coverage = null, this.linkVersion += 1, this.emit();
  }
  /** series values for a key, newest last */
  series(i, r) {
    return this.slice(i).history.get(r) ?? [];
  }
  keys(i) {
    return Array.from(this.slice(i).history.keys());
  }
}
const re = new K4();
function Ns() {
  return O.useSyncExternalStore(
    re.subscribe,
    () => re.linkVersion + (re.lastTickAt ? 1 : 0),
    () => re.linkVersion + (re.lastTickAt ? 1 : 0)
  ), {
    status: re.link,
    tickSeconds: re.tickSeconds,
    clients: re.clients,
    coverage: re.coverage,
    lastTickAt: re.lastTickAt,
    windowSeconds: re.windowSeconds,
    historySeconds: re.historySeconds,
    backfillSeconds: re.backfillSeconds,
    resolution: re.resolution,
    coarseSeconds: re.coarseSeconds
  };
}
function ln(a) {
  return O.useSyncExternalStore(
    re.subscribe,
    () => a ? re.slice(a).version : 0,
    () => a ? re.slice(a).version : 0
  ), a ? { ...re.slice(a), nodeId: a } : { snapshot: null, history: /* @__PURE__ */ new Map(), latest: {}, summary: {}, version: 0, nodeId: null };
}
function wn(a, i) {
  const l = ln(a).snapshot?.sections?.[i];
  return l || {
    status: "unavailable",
    source: "none",
    message: "waiting for the first telemetry frame",
    data: {},
    attempted: []
  };
}
function Q4(a) {
  const i = ln(a);
  i.version;
  const r = a ? re.health[a]?.alerts ?? i.snapshot?.alerts ?? [] : [];
  return { severity: r.reduce((f, d) => {
    const h = { ok: 0, warn: 1, crit: 2 };
    return h[d.severity] > h[f] ? d.severity : f;
  }, "ok"), alerts: r, age_seconds: a ? re.health[a]?.age_seconds ?? 0 : 0 };
}
function Nb() {
  return O.useSyncExternalStore(
    re.subscribe,
    () => re.healthVersion,
    () => re.healthVersion
  ), re.health;
}
function P4() {
  return O.useCallback((a) => re.setWindow(a), []);
}
function o1({ nodeId: a }) {
  const i = wn(a, "system"), r = ln(a);
  r.version;
  const l = re.series(a, "cpu.util"), f = re.series(a, "memory.used_gb"), d = r.summary["memory.used_gb"], h = i.data?.cores ?? [], m = i.data?.memory, y = i.data?.swap, x = Bl(i.data?.cpu_load_percent), v = D4(m?.percent);
  return /* @__PURE__ */ u.jsxs(Zt, { span: "wp-span-6", id: "card-host", delay: 0.02, children: [
    /* @__PURE__ */ u.jsx(
      bi,
      {
        title: "System — CPU, Memory & Load",
        icon: /* @__PURE__ */ u.jsx(La, { size: 17 }),
        kicker: i.status === "ok" ? `${i.data.hostname} · ${i.data.transport}` : "host telemetry",
        right: /* @__PURE__ */ u.jsx(
          Pe,
          {
            tone: i.status === "ok" ? "live" : "idle",
            text: i.status === "ok" ? `LIVE ${ge(i.data?.cpu_load_percent, 0)}% CPU` : la(i.status, i.reason),
            pulse: i.status === "ok"
          }
        )
      }
    ),
    i.status !== "ok" && /* @__PURE__ */ u.jsx(wi, { status: i.status, source: i.source, message: i.message, attempted: i.attempted, reason: i.reason }),
    i.status === "ok" && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsxs("div", { className: "wp-col wp-col--2 gap-4", children: [
        /* @__PURE__ */ u.jsx(
          nh,
          {
            value: ge(i.data.cpu_load_percent, 1),
            unit: "%",
            label: "CPU load avg",
            tone: x,
            hint: `load ${i.data.loadavg?.join(" / ") ?? "—"}`
          }
        ),
        /* @__PURE__ */ u.jsx(
          nh,
          {
            value: m ? (m.used / 1e9).toFixed(1) : "—",
            unit: `of ${m && m.total ? (m.total / 1e9).toFixed(0) : "—"} GB`,
            label: "RAM in use",
            tone: v,
            hint: ws(m?.percent, 1)
          }
        )
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "mt-5 wp-col", children: [
        /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3", children: [
          /* @__PURE__ */ u.jsxs("div", { className: "mb-1.5 flex items-baseline justify-between", children: [
            /* @__PURE__ */ u.jsxs("span", { className: "label", children: [
              "CPU % · ",
              i.data.cpu_model
            ] }),
            /* @__PURE__ */ u.jsxs("span", { className: "num text-[0.7rem] font-bold ink-3", children: [
              i.data.cpu_count_physical,
              "c / ",
              i.data.cpu_count_logical,
              "t",
              i.data.cpu_governor ? ` · ${i.data.cpu_governor}` : ""
            ] })
          ] }),
          /* @__PURE__ */ u.jsx(bn, { points: l, tone: x, height: 54 })
        ] }),
        /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3", children: [
          /* @__PURE__ */ u.jsxs("div", { className: "mb-1.5 flex items-baseline justify-between", children: [
            /* @__PURE__ */ u.jsx("span", { className: "label", children: "RAM used (GB) · rolling window" }),
            /* @__PURE__ */ u.jsx("span", { className: "num text-[0.7rem] font-bold ink-3", children: d ? `avg ${ge(d.avg, 1)} · max ${ge(d.max, 1)}` : "buffering…" })
          ] }),
          /* @__PURE__ */ u.jsx(bn, { points: f, tone: v, height: 48, min: 0 })
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "mt-5", children: [
        /* @__PURE__ */ u.jsxs("div", { className: "mb-2 flex items-center justify-between", children: [
          /* @__PURE__ */ u.jsx("span", { className: "label", children: "Per-core load" }),
          /* @__PURE__ */ u.jsxs("span", { className: "label", children: [
            h.length,
            " logical cores"
          ] })
        ] }),
        /* @__PURE__ */ u.jsx(
          "div",
          {
            className: "grid gap-1.5",
            style: { gridTemplateColumns: "repeat(auto-fill, minmax(2.6rem, 1fr))" },
            children: h.slice(0, 24).map((g) => /* @__PURE__ */ u.jsxs("div", { className: "flex flex-col items-center gap-1", title: `cpu${g.id}: ${g.load}%`, children: [
              /* @__PURE__ */ u.jsx("div", { className: "neu-track flex h-11 w-full items-end", style: { width: "100%" }, children: /* @__PURE__ */ u.jsx(
                "div",
                {
                  className: "w-full rounded-full transition-[height] duration-500",
                  style: {
                    height: `${Math.max(4, g.load)}%`,
                    background: `linear-gradient(180deg, ${Bl(g.load) === "ok" ? "var(--c-ok)" : Bl(g.load) === "warn" ? "var(--c-warn)" : "var(--c-crit)"}, color-mix(in oklab, var(--c-live) 70%, transparent))`
                  }
                }
              ) }),
              /* @__PURE__ */ u.jsx("span", { className: "num text-[0.55rem] font-bold ink-3", children: g.id })
            ] }, g.id))
          }
        )
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "mt-5 wp-col wp-col--4 gap-3", children: [
        /* @__PURE__ */ u.jsx(Ro, { icon: /* @__PURE__ */ u.jsx(TT, { size: 14 }), label: "Swap", value: ws(y?.percent, 1), sub: Ha(y?.used ?? 0, 0) }),
        /* @__PURE__ */ u.jsx(Ro, { icon: /* @__PURE__ */ u.jsx(jt, { size: 14 }), label: "Uptime", value: i.data.uptime_pretty, sub: `boot ${xi(i.data.boot_time)}` }),
        /* @__PURE__ */ u.jsx(Ro, { icon: /* @__PURE__ */ u.jsx(mT, { size: 14 }), label: "Kernel", value: i.data.kernel, sub: i.data.arch }),
        /* @__PURE__ */ u.jsx(Ro, { icon: /* @__PURE__ */ u.jsx(gi, { size: 14 }), label: "Procs", value: String(i.data.process_count), sub: `idle ${ws(i.data.cpu_breakdown?.idle, 0)}` })
      ] })
    ] })
  ] });
}
function c1({ nodeId: a }) {
  const i = wn(a, "system");
  ln(a).version;
  const l = i.data?.zfs;
  return /* @__PURE__ */ u.jsxs(Zt, { span: "wp-span-12", id: "card-zfs", delay: 0.07, children: [
    /* @__PURE__ */ u.jsx(
      bi,
      {
        title: "ZFS Storage",
        icon: /* @__PURE__ */ u.jsx(oT, { size: 17 }),
        kicker: i.status === "ok" ? `${(l?.pools ?? []).length} pool${(l?.pools ?? []).length === 1 ? "" : "s"} · ${l?.source || "no pool source"}` : "zpool / block device",
        right: /* @__PURE__ */ u.jsx(
          Pe,
          {
            tone: i.status === "ok" ? "live" : "idle",
            text: i.status === "ok" ? `${(l?.pools ?? []).length} pools` : la(i.status, i.reason),
            pulse: i.status === "ok"
          }
        )
      }
    ),
    i.status !== "ok" && /* @__PURE__ */ u.jsx(wi, { status: i.status, source: i.source, message: i.message, attempted: i.attempted, reason: i.reason }),
    i.status === "ok" && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsxs("div", { className: "space-y-2.5", children: [
        (l?.pools ?? []).map((f) => /* @__PURE__ */ u.jsx(J4, { pool: f, arc: l?.arc }, f.name)),
        !l?.pools?.length && /* @__PURE__ */ u.jsxs("p", { className: "rounded-[14px] p-3 text-[0.78rem] font-bold ink-3 neu-inset", children: [
          "No ZFS pools reported by ",
          i.attempted.join(", ") || "the collector"
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "mt-5 wp-col wp-col--2 gap-2", children: [
        (i.data?.nvme ?? []).map((f) => /* @__PURE__ */ u.jsxs("div", { className: "neu-tile flex items-center gap-3 p-3", children: [
          /* @__PURE__ */ u.jsx(k1, { size: 16, className: "shrink-0 ink-2" }),
          /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ u.jsx("p", { className: "truncate text-[0.78rem] font-extrabold", children: f.model || f.name }),
            /* @__PURE__ */ u.jsxs("p", { className: "num truncate text-[0.68rem] font-bold ink-3", children: [
              f.name,
              " · ",
              f.state,
              " · ",
              f.size ? Ha(f.size, 0) : "size n/a",
              " · ",
              f.firmware || "fw —"
            ] })
          ] })
        ] }, f.name)),
        (i.data?.mounts ?? []).slice(0, 4).map((f) => /* @__PURE__ */ u.jsxs("div", { className: "neu-tile p-3", children: [
          /* @__PURE__ */ u.jsxs("div", { className: "flex items-baseline justify-between gap-2", children: [
            /* @__PURE__ */ u.jsx("span", { className: "truncate text-[0.76rem] font-extrabold", children: f.mountpoint }),
            /* @__PURE__ */ u.jsxs("span", { className: "num text-[0.68rem] font-bold ink-3", children: [
              ws(f.percent, 0),
              " of ",
              Ha(f.total, 0)
            ] })
          ] }),
          /* @__PURE__ */ u.jsx("div", { className: "mt-2", children: /* @__PURE__ */ u.jsx(qa, { value: f.percent, tone: Sb(f.percent), height: 6 }) }),
          /* @__PURE__ */ u.jsxs("p", { className: "num mt-1.5 text-[0.65rem] font-bold ink-3", children: [
            f.device,
            " · ",
            f.fstype
          ] })
        ] }, f.mountpoint))
      ] })
    ] })
  ] });
}
function J4({ pool: a, arc: i }) {
  const r = a.health?.toUpperCase() === "ONLINE" ? "ok" : a.health?.toUpperCase() === "DEGRADED" ? "warn" : "crit", l = a.cap_percent ?? Number(String(a.cap ?? "").replace("%", "")), f = i ?? {}, d = a.io ?? {}, h = d.ops !== void 0 ? Number(d.ops) : null;
  return /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3.5", children: [
    /* @__PURE__ */ u.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsx(Pe, { tone: r, text: a.health || "UNKNOWN" }),
        /* @__PURE__ */ u.jsx("span", { className: "text-[0.86rem] font-extrabold", children: a.name })
      ] }),
      /* @__PURE__ */ u.jsxs("span", { className: "num text-[0.7rem] font-bold ink-3", children: [
        a.alloc || "—",
        " used · ",
        a.free || "—",
        " free · ",
        a.size || "—",
        " total",
        a.frag ? ` · frag ${a.frag}` : "",
        a.errors ? ` · ${a.errors} errs` : ""
      ] })
    ] }),
    /* @__PURE__ */ u.jsx("div", { className: "mt-2.5", children: /* @__PURE__ */ u.jsx(qa, { value: Number.isFinite(l) ? l : 0, tone: Sb(l), height: 7 }) }),
    /* @__PURE__ */ u.jsxs("div", { className: "mt-2 flex flex-wrap items-center justify-between gap-2", children: [
      /* @__PURE__ */ u.jsxs("p", { className: "num text-[0.65rem] font-bold ink-3", children: [
        a.mountpoint ? `mount ${a.mountpoint} · ` : "",
        h !== null ? `${h} pool ops · ` : "",
        f.size ? `ARC ${Ha(f.size, 0)} (${ws(f.percent, 0)} of cache)` : "ARC n/a"
      ] }),
      a.kstat_state && /* @__PURE__ */ u.jsxs("span", { className: "label", children: [
        "kstat: ",
        a.kstat_state
      ] })
    ] })
  ] });
}
function Ro({
  icon: a,
  label: i,
  value: r,
  sub: l
}) {
  return /* @__PURE__ */ u.jsxs("div", { className: "neu-tile p-3", children: [
    /* @__PURE__ */ u.jsxs("span", { className: "mb-1.5 flex items-center gap-1.5 label", children: [
      a,
      i
    ] }),
    /* @__PURE__ */ u.jsx("p", { className: "truncate text-[0.85rem] font-extrabold", children: r }),
    l && /* @__PURE__ */ u.jsx("p", { className: "num mt-0.5 truncate text-[0.65rem] font-bold ink-3", children: l })
  ] });
}
function F4({ nodeId: a }) {
  const i = wn(
    a,
    "thermals"
  );
  ln(a).version;
  const d = [...(i.data?.sensors ?? []).filter((m) => m.temp_c !== null && m.temp_c !== void 0)].sort((m, y) => (y.temp_c ?? 0) - (m.temp_c ?? 0)), h = [
    { key: "cpu_package", label: "CPU package", icon: /* @__PURE__ */ u.jsx(gi, { size: 13 }) },
    { key: "vrm", label: "VRM", icon: /* @__PURE__ */ u.jsx(bs, {}) },
    { key: "motherboard", label: "Motherboard", icon: /* @__PURE__ */ u.jsx(La, { size: 13 }) },
    { key: "nvme", label: "NVMe SSD", icon: /* @__PURE__ */ u.jsx(k1, { size: 13 }) }
  ];
  return /* @__PURE__ */ u.jsxs(Zt, { span: "wp-span-6", id: "card-thermals", delay: 0.06, children: [
    /* @__PURE__ */ u.jsx(
      bi,
      {
        title: "Component & GPU Thermals",
        icon: /* @__PURE__ */ u.jsx(ej, { size: 17 }),
        kicker: i.status === "ok" ? `${i.data.chips?.length ?? 0} sensor groups · ${i.source}` : "lm-sensors / hwmon",
        right: /* @__PURE__ */ u.jsx(
          Pe,
          {
            tone: sa(i.data?.peaks?.cpu_package ?? null),
            text: i.status === "ok" ? `MAX ${ge(d.length ? Math.max(...d.map((m) => m.temp_c ?? 0)) : null, 1)}°C` : la(i.status, i.reason),
            pulse: i.status === "ok"
          }
        )
      }
    ),
    i.status !== "ok" && /* @__PURE__ */ u.jsx(wi, { status: i.status, source: i.source, message: i.message, attempted: i.attempted, reason: i.reason }),
    i.status === "ok" && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsx("div", { className: "wp-col wp-col--2to4 gap-2.5", children: h.map((m) => {
        const y = d.filter((v) => v.category === m.key), x = y.length ? y[0].temp_c : null;
        return /* @__PURE__ */ u.jsxs("div", { className: "neu-inset flex flex-col gap-1 p-3", children: [
          /* @__PURE__ */ u.jsxs("span", { className: "label flex items-center gap-1.5", children: [
            m.icon,
            m.label
          ] }),
          /* @__PURE__ */ u.jsx(
            "span",
            {
              className: "kpi text-[1.3rem]",
              style: { color: x === null ? "var(--ink-3)" : `var(--c-${sa(x) === "idle" ? "idle" : sa(x)})` },
              children: x === null ? "—" : `${ge(x, 1)}°`
            }
          ),
          /* @__PURE__ */ u.jsx("span", { className: "num text-[0.62rem] font-bold ink-3", children: y.length ? `${y.length} sensor${y.length > 1 ? "s" : ""}` : "no sensor" })
        ] }, m.key);
      }) }),
      /* @__PURE__ */ u.jsx("div", { className: "mt-4 wp-col wp-col--2 gap-2", children: d.slice(0, 9).map((m) => {
        const y = re.series(a, `thermal.${u1(m.chip)}.${u1(m.label)}`), x = L4(m.temp_c, m.high_c, m.critical_c);
        return /* @__PURE__ */ u.jsxs("div", { className: "neu-tile grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3", children: [
          /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ u.jsx("p", { className: "truncate text-[0.78rem] font-extrabold", children: m.label }),
            /* @__PURE__ */ u.jsxs("p", { className: "num truncate text-[0.65rem] font-bold ink-3", children: [
              m.category,
              m.high_c ? ` · high ${ge(m.high_c, 0)}°` : "",
              m.critical_c ? ` · crit ${ge(m.critical_c, 0)}°` : "",
              y.length ? ` · ${y.length} pts` : ""
            ] })
          ] }),
          /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-3", children: [
            "/* the sparkline is counter-text: it disappears on a surface too narrow to show it beside the reading */",
            /* @__PURE__ */ u.jsx(bn, { points: y, tone: x, height: 30, className: "wp-hide-narrow w-24" }),
            /* @__PURE__ */ u.jsxs("span", { className: "kpi text-right text-[1.05rem]", style: { color: `var(--c-${x})` }, children: [
              ge(m.temp_c, 1),
              "°"
            ] })
          ] })
        ] }, `${m.chip}-${m.label}`);
      }) }),
      i.message && /* @__PURE__ */ u.jsx("p", { className: "mt-3 text-[0.7rem] font-bold ink-3", children: i.message })
    ] })
  ] });
}
function u1(a) {
  return (a || "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 64);
}
function W4({ nodeId: a }) {
  const i = wn(a, "gpus");
  ln(a).version;
  const l = i.data?.gpus ?? [], f = i.data?.count ?? l.length, d = l.filter((m) => m.temp_c !== null && m.temp_c !== void 0), h = i.status === "ok";
  return /* @__PURE__ */ u.jsxs(Zt, { span: "wp-span-12", id: "card-gpu", delay: 0.08, children: [
    /* @__PURE__ */ u.jsx(
      bi,
      {
        title: "GPU Farm Thermals & Utilisation",
        icon: /* @__PURE__ */ u.jsx(rh, { size: 17 }),
        kicker: h ? `${f} × ${l[0]?.name ?? "GPU"} · ${i.source}` : "nvidia-smi / NVML",
        right: /* @__PURE__ */ u.jsx(
          Pe,
          {
            tone: d.length ? sa(Math.max(...d.map((m) => m.temp_c ?? 0))) : "idle",
            text: h ? `${f} LIVE` : la(i.status, i.reason),
            pulse: h
          }
        )
      }
    ),
    !h && /* @__PURE__ */ u.jsx(wi, { status: i.status, source: i.source, message: i.message, attempted: i.attempted, reason: i.reason }),
    h && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsxs("div", { className: "wp-col wp-col--3 gap-3", children: [
        d.length === 0 ? /* @__PURE__ */ u.jsxs("div", { className: "neu-inset flex h-full flex-col justify-center gap-2 p-4", children: [
          /* @__PURE__ */ u.jsx("span", { className: "label", children: "no live GPU counters" }),
          /* @__PURE__ */ u.jsxs("p", { className: "text-[0.8rem] font-extrabold", style: { color: "var(--c-warn)" }, children: [
            l.length,
            " GPUs identified"
          ] }),
          /* @__PURE__ */ u.jsxs("p", { className: "text-[0.7rem] font-bold ink-3", children: [
            "temperature, VRAM, wattage and fan need ",
            /* @__PURE__ */ u.jsx("span", { className: "font-mono", children: "nvidia-smi" }),
            " (or NVML access) on the machine that owns the devices — run the host-agent there and they appear automatically."
          ] })
        ] }) : /* @__PURE__ */ u.jsx(
          jb,
          {
            value: i.data.max_temp_c ?? 0,
            max: 110,
            label: "hottest GPU",
            unit: "°C",
            size: 124,
            tone: sa(i.data.max_temp_c),
            digits: 0,
            sublabel: `${i.data.count} devices`
          }
        ),
        /* @__PURE__ */ u.jsxs("div", { className: "wp-span-2 wp-col wp-col--2 gap-3", children: [
          /* @__PURE__ */ u.jsxs("div", { className: "neu-inset flex flex-col justify-center gap-1 p-3", children: [
            /* @__PURE__ */ u.jsxs("span", { className: "label flex items-center gap-1.5", children: [
              /* @__PURE__ */ u.jsx(bs, { size: 12 }),
              " total draw"
            ] }),
            /* @__PURE__ */ u.jsxs("span", { className: "kpi ink-live", style: { fontSize: "var(--wp-kpi-size, 1.5rem)" }, children: [
              ge(i.data.total_power_w, 1),
              /* @__PURE__ */ u.jsx("span", { className: "ml-1 text-[0.7rem] font-bold ink-3", children: "W" })
            ] }),
            /* @__PURE__ */ u.jsx(bn, { points: re.series(a, "gpu.total_power_w"), tone: "live", height: 34, min: 0 })
          ] }),
          /* @__PURE__ */ u.jsxs("div", { className: "neu-inset flex flex-col justify-center gap-1 p-3", children: [
            /* @__PURE__ */ u.jsxs("span", { className: "label flex items-center gap-1.5", children: [
              /* @__PURE__ */ u.jsx(gi, { size: 12 }),
              " avg utilisation"
            ] }),
            /* @__PURE__ */ u.jsxs("span", { className: "kpi ink-ok", style: { fontSize: "var(--wp-kpi-size, 1.5rem)" }, children: [
              ge(i.data.avg_util_percent, 1),
              /* @__PURE__ */ u.jsx("span", { className: "ml-1 text-[0.7rem] font-bold ink-3", children: "%" })
            ] }),
            /* @__PURE__ */ u.jsx(bn, { points: re.series(a, "gpu.avg_util"), tone: "ok", height: 34, min: 0, max: 100 })
          ] }),
          /* @__PURE__ */ u.jsx("div", { className: "wp-span-2", children: /* @__PURE__ */ u.jsx(
            nh,
            {
              value: `${d.length}/${l.length}`,
              unit: "with counters",
              label: i.message ? `notice: ${i.message}` : "temperature, VRAM, wattage, fan and util streaming",
              tone: d.length ? "ok" : "warn"
            }
          ) })
        ] })
      ] }),
      /* @__PURE__ */ u.jsx("div", { className: "mt-5 space-y-3", children: l.map((m) => /* @__PURE__ */ u.jsx(I4, { gpu: m, nodeId: a }, m.index)) })
    ] })
  ] });
}
function I4({ gpu: a, nodeId: i }) {
  const r = a.index, l = re.series(i, `gpu.${r}.temp_c`), f = re.series(i, `gpu.${r}.util`), d = re.series(i, `gpu.${r}.power_w`), h = re.slice(i).summary, m = a.temp_c !== null && a.temp_c !== void 0, y = sa(a.temp_c);
  return /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-4", children: [
    /* @__PURE__ */ u.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsxs("span", { className: "num rounded-full px-2 py-0.5 text-[0.62rem] font-extrabold neu-tile", children: [
          "GPU ",
          r
        ] }),
        /* @__PURE__ */ u.jsx("span", { className: "text-[0.82rem] font-extrabold", children: a.name }),
        a.source && /* @__PURE__ */ u.jsx("span", { className: "label", children: a.source })
      ] }),
      /* @__PURE__ */ u.jsx("div", { className: "flex items-center gap-3", children: m ? /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
        /* @__PURE__ */ u.jsxs("span", { className: "kpi text-[1.15rem]", style: { color: `var(--c-${y})` }, children: [
          ge(a.temp_c, 0),
          "°C"
        ] }),
        a.fan_percent !== null && a.fan_percent !== void 0 && /* @__PURE__ */ u.jsxs("span", { className: "flex items-center gap-1 num text-[0.7rem] font-bold ink-3", children: [
          /* @__PURE__ */ u.jsx(N1, { size: 12 }),
          " ",
          ge(a.fan_percent, 0),
          "%"
        ] })
      ] }) : /* @__PURE__ */ u.jsx("span", { className: "label", children: "counters unavailable" }) })
    ] }),
    m ? /* @__PURE__ */ u.jsxs("div", { className: "wp-col wp-col--2 gap-3", children: [
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx(
          qa,
          {
            value: a.util_percent ?? 0,
            tone: Bl(a.util_percent),
            height: 7,
            label: "util",
            right: `${ge(a.util_percent, 0)}%`
          }
        ),
        /* @__PURE__ */ u.jsx("div", { className: "mt-2", children: /* @__PURE__ */ u.jsx(
          qa,
          {
            value: a.mem_percent ?? 0,
            tone: V4(a.mem_percent),
            height: 7,
            label: `VRAM ${ge(a.mem_used_mib, 0)} / ${ge(a.mem_total_mib, 0)} MiB`,
            right: ws(a.mem_percent, 0)
          }
        ) }),
        /* @__PURE__ */ u.jsxs("p", { className: "num mt-2 text-[0.65rem] font-bold ink-3", children: [
          a.power_w !== null ? `${ge(a.power_w, 1)} W${a.power_limit_w ? ` / ${ge(a.power_limit_w, 0)} W cap` : ""}` : "power n/a",
          a.sm_clock_mhz ? ` · ${ge(a.sm_clock_mhz, 0)} MHz` : "",
          a.sm_clock_max_mhz ? " max" : "",
          a.mem_temp_c ? ` · mem ${ge(a.mem_temp_c, 0)}°C` : "",
          a.pcie_gen ? ` · PCIe gen${ge(a.pcie_gen, 0)}×${ge(a.pcie_width, 0)}` : ""
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "wp-span-2 wp-col wp-col--3 gap-2", children: [
        /* @__PURE__ */ u.jsx(xd, { label: "temp °C", points: l, tone: y, latest: a.temp_c }),
        /* @__PURE__ */ u.jsx(xd, { label: "util %", points: f, tone: Bl(a.util_percent), latest: a.util_percent }),
        /* @__PURE__ */ u.jsx(xd, { label: "power W", points: d, tone: U4(a.power_w), latest: a.power_w })
      ] })
    ] }) : /* @__PURE__ */ u.jsxs("p", { className: "num mt-2 break-all text-[0.68rem] font-bold ink-3", children: [
      a.bus ? `PCIe ${a.bus}` : "",
      a.pcie_gen ? ` · gen${ge(a.pcie_gen, 0)}x${ge(a.pcie_width ?? 0, 0)}` : "",
      a.uuid ? ` · ${a.uuid}` : "",
      a.driver_version ? ` · driver ${a.driver_version}` : "",
      a.power_state ? ` · ${a.power_state}` : "",
      h[`gpu.${r}.temp_c`] ? " · counters streaming" : ""
    ] })
  ] });
}
function xd({
  label: a,
  points: i,
  tone: r,
  latest: l
}) {
  return /* @__PURE__ */ u.jsxs("div", { className: "neu-tile p-2", children: [
    /* @__PURE__ */ u.jsxs("div", { className: "flex items-baseline justify-between", children: [
      /* @__PURE__ */ u.jsx("span", { className: "label", children: a }),
      /* @__PURE__ */ u.jsx("span", { className: "num text-[0.72rem] font-extrabold", children: ge(l, 0) })
    ] }),
    /* @__PURE__ */ u.jsx(bn, { points: i, tone: r, height: 30, className: "mt-1" })
  ] });
}
function eA({ nodeId: a }) {
  const i = wn(a, "bmc");
  ln(a).version;
  const l = i.data, f = l?.fans ?? [], d = l?.temperatures ?? [], h = l?.power ?? [], m = l?.summary, y = m?.health === "critical" ? "crit" : m?.health === "warning" ? "warn" : m ? "ok" : "idle";
  return /* @__PURE__ */ u.jsxs(Zt, { span: "wp-span-4", id: "card-bmc", delay: 0.1, children: [
    /* @__PURE__ */ u.jsx(
      bi,
      {
        title: "BMC / IPMI Hardware Health",
        icon: /* @__PURE__ */ u.jsx(tA, {}),
        kicker: i.status === "ok" ? `${i.source} · ${l.config?.host || l.config?.redfish_url || ""}` : "ipmitool / Redfish",
        right: /* @__PURE__ */ u.jsx(Pe, { tone: y, text: i.status === "ok" ? (m?.health ?? "ok").toUpperCase() : la(i.status, i.reason), pulse: i.status === "ok" })
      }
    ),
    i.status !== "ok" && /* @__PURE__ */ u.jsx(wi, { status: i.status, source: i.source, message: i.message, attempted: i.attempted, reason: i.reason }),
    i.status === "ok" && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsxs("div", { className: "wp-col wp-col--2 gap-3", children: [
        /* @__PURE__ */ u.jsx(
          jb,
          {
            value: m?.temp_max_c ?? 0,
            max: 100,
            label: "max BMC temp",
            unit: "°C",
            size: 112,
            tone: sa(m?.temp_max_c),
            digits: 1,
            sublabel: `${m?.temp_count ?? 0} sensors`
          }
        ),
        /* @__PURE__ */ u.jsxs("div", { className: "flex flex-col gap-2", children: [
          /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3", children: [
            /* @__PURE__ */ u.jsxs("span", { className: "label flex items-center gap-1.5", children: [
              /* @__PURE__ */ u.jsx(bs, { size: 12 }),
              " system power"
            ] }),
            /* @__PURE__ */ u.jsxs("p", { className: "kpi mt-1 text-[1.3rem] ink-live", children: [
              m?.power_total_w ? ge(m.power_total_w, 0) : "—",
              /* @__PURE__ */ u.jsx("span", { className: "ml-1 text-[0.68rem] font-bold ink-3", children: "W" })
            ] }),
            /* @__PURE__ */ u.jsx(bn, { points: re.series(a, "bmc.power_total_w"), tone: "live", height: 26, min: 0 })
          ] }),
          /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3", children: [
            /* @__PURE__ */ u.jsxs("span", { className: "label flex items-center gap-1.5", children: [
              /* @__PURE__ */ u.jsx(N1, { size: 12 }),
              " fan floor"
            ] }),
            /* @__PURE__ */ u.jsxs("p", { className: "kpi mt-1 text-[1.3rem] ink-ok", children: [
              m?.fan_min_rpm ? ge(m.fan_min_rpm, 0) : "—",
              /* @__PURE__ */ u.jsx("span", { className: "ml-1 text-[0.68rem] font-bold ink-3", children: "RPM" })
            ] }),
            /* @__PURE__ */ u.jsx(bn, { points: re.series(a, "bmc.fan_min_rpm"), tone: "ok", height: 26, min: 0 })
          ] })
        ] })
      ] }),
      f.length > 0 && /* @__PURE__ */ u.jsxs("div", { className: "mt-4", children: [
        /* @__PURE__ */ u.jsx("span", { className: "label", children: "Fan rails (live RPM)" }),
        /* @__PURE__ */ u.jsx("div", { className: "wp-col wp-col--2to3 mt-2 gap-2", children: f.slice(0, 12).map((x) => {
          const v = re.series(a, `bmc.fan.${f1(x.name)}.rpm`), g = Math.max(3e3, ...f.map((w) => w.value ?? 0));
          return /* @__PURE__ */ u.jsxs("div", { className: "neu-tile p-2.5", children: [
            /* @__PURE__ */ u.jsxs("div", { className: "flex items-baseline justify-between gap-1", children: [
              /* @__PURE__ */ u.jsx("span", { className: "truncate text-[0.68rem] font-extrabold", children: x.name }),
              /* @__PURE__ */ u.jsx("span", { className: "num text-[0.72rem] font-extrabold", children: x.value === null ? "—" : ge(x.value, 0) })
            ] }),
            /* @__PURE__ */ u.jsx("div", { className: "mt-1.5", children: /* @__PURE__ */ u.jsx(qa, { value: x.value ?? 0, max: g, tone: x.state && x.state !== "ok" && x.state !== "ns" ? "warn" : "ok", height: 5 }) }),
            /* @__PURE__ */ u.jsxs("p", { className: "num mt-1 text-[0.6rem] font-bold ink-3", children: [
              x.unit || "RPM",
              " · ",
              v.length,
              " pts"
            ] })
          ] }, x.name);
        }) })
      ] }),
      d.length > 0 && /* @__PURE__ */ u.jsxs("div", { className: "mt-4", children: [
        /* @__PURE__ */ u.jsx("span", { className: "label", children: "Inlet / exhaust / VRM temps" }),
        /* @__PURE__ */ u.jsx("div", { className: "mt-2 space-y-1.5", children: d.slice(0, 8).map((x) => /* @__PURE__ */ u.jsxs("div", { className: "neu-tile flex items-center justify-between gap-3 px-3 py-2", children: [
          /* @__PURE__ */ u.jsx("span", { className: "truncate text-[0.72rem] font-extrabold", children: x.name }),
          /* @__PURE__ */ u.jsxs("span", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ u.jsx(bn, { points: re.series(a, `bmc.temp.${f1(x.name)}.c`), tone: sa(x.value), height: 22, className: "w-20" }),
            /* @__PURE__ */ u.jsx("span", { className: "kpi w-14 text-right text-[0.95rem]", style: { color: `var(--c-${sa(x.value)})` }, children: x.value === null ? "—" : ge(x.value, 1) })
          ] })
        ] }, x.name)) })
      ] }),
      h.length > 0 && /* @__PURE__ */ u.jsx("div", { className: "wp-col wp-col--2to3 mt-4 gap-2", children: h.slice(0, 6).map((x) => /* @__PURE__ */ u.jsxs("div", { className: "neu-tile p-2.5", children: [
        /* @__PURE__ */ u.jsx("span", { className: "label truncate", children: x.name }),
        /* @__PURE__ */ u.jsxs("p", { className: "kpi mt-1 text-[1rem]", children: [
          x.value === null ? x.raw : ge(x.value, 0),
          /* @__PURE__ */ u.jsx("span", { className: "ml-1 text-[0.62rem] font-bold ink-3", children: x.unit })
        ] })
      ] }, x.name)) }),
      Object.keys(l.health ?? {}).length > 0 && /* @__PURE__ */ u.jsx("div", { className: "mt-4 flex flex-wrap gap-1.5", children: Object.entries(l.health ?? {}).filter(([, x]) => x).slice(0, 8).map(([x, v]) => /* @__PURE__ */ u.jsxs("span", { className: "num rounded-full neu-tile px-2.5 py-1 text-[0.62rem] font-bold", children: [
        /* @__PURE__ */ u.jsxs("span", { className: "ink-3", children: [
          x.replace(/_/g, " "),
          ":"
        ] }),
        " ",
        String(v)
      ] }, x)) })
    ] })
  ] });
}
function tA() {
  return /* @__PURE__ */ u.jsxs("svg", { width: "17", height: "17", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ u.jsx("path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }),
    /* @__PURE__ */ u.jsx("path", { d: "M9 12h2l1-3 2 6 1-3h2" })
  ] });
}
function f1(a) {
  return (a || "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 64);
}
function Xh() {
  const i = globalThis.__WP_TRANSPORT__?.origin;
  return typeof i == "string" && /^https?:\/\//.test(i) ? i.replace(/\/+$/, "") : location.origin;
}
function nA(a, i, r = []) {
  const l = a.startsWith("https:") ? "wss" : "ws", f = new URL(a).host, d = `window=${i}${r.length ? `&nodes=${r.join(",")}` : ""}`;
  return `${l}://${f}/ws/telemetry?${d}`;
}
function aA({ nodeIds: a, windowSeconds: i }) {
  const r = O.useRef(null), l = O.useRef(0), f = a.join(",") + "|" + i;
  return O.useEffect(() => {
    let d = !1;
    const h = () => {
      if (d) return;
      re.setLink(l.current ? "reconnecting" : "connecting");
      const m = nA(Xh(), i, a), y = new WebSocket(m);
      r.current = y, y.onopen = () => {
        l.current = 0, re.setLink("open");
      }, y.onmessage = (x) => {
        let v;
        try {
          v = JSON.parse(x.data);
        } catch {
          return;
        }
        v.type === "hello" ? re.applyHello(v.data) : v.type === "tick" && re.applyTick(v.data);
      }, y.onclose = () => {
        if (d) return;
        re.setLink("reconnecting"), l.current += 1;
        const x = Math.min(8e3, 600 * l.current);
        setTimeout(h, x);
      }, y.onerror = () => y.close();
    };
    return h(), re.startStalenessTimer(), () => {
      d = !0, r.current?.close();
    };
  }, [f]), r;
}
const ah = "wp.admin.token";
function kb() {
  try {
    return sessionStorage.getItem(ah);
  } catch {
    return null;
  }
}
function d1(a) {
  try {
    a ? sessionStorage.setItem(ah, a) : sessionStorage.removeItem(ah);
  } catch {
  }
}
async function vn(a, i) {
  const r = kb(), l = {};
  new Headers(i?.headers ?? void 0).forEach((m, y) => {
    l[y] = m;
  }), l["content-type"] ??= "application/json", r && (l["x-admin-token"] = r);
  const f = await fetch(`${Xh()}${a}`, { ...i, headers: l }), d = await f.text();
  let h = null;
  try {
    h = d ? JSON.parse(d) : null;
  } catch {
    h = { detail: d };
  }
  if (!f.ok) {
    const m = h?.detail, y = typeof m == "string" ? m : m ? JSON.stringify(m) : `HTTP ${f.status}`;
    throw new Ab(f.status, y);
  }
  return h;
}
class Ab extends Error {
  status;
  needsAdmin;
  constructor(i, r) {
    super(r), this.status = i, this.needsAdmin = i === 401 || i === 403 && /(admin|WP_ADMIN_TOKEN)/i.test(r);
  }
}
const iA = [
  { action: "start", label: "Start", icon: /* @__PURE__ */ u.jsx(CT, { size: 12 }), tone: "var(--c-ok)" },
  { action: "restart", label: "Restart", icon: /* @__PURE__ */ u.jsx(Xl, { size: 12 }), tone: "var(--c-live)" },
  { action: "stop", label: "Stop", icon: /* @__PURE__ */ u.jsx(QT, { size: 12 }), tone: "var(--c-crit)" },
  { action: "snapshot", label: "Snap", icon: /* @__PURE__ */ u.jsx(FT, { size: 12 }), tone: "var(--c-warn)" }
];
function sA({
  nodeId: a,
  nodeMode: i,
  onRefresh: r
}) {
  const l = wn(a, "incus");
  ln(a).version;
  const [d, h] = O.useState(null), [m, y] = O.useState(null), x = l.data?.instances ?? [], v = l.data?.summary, g = i === "agent_push" || i === "agent_poll";
  async function w(T, A) {
    const N = `${T.name}:${A}`;
    h(N), y(null);
    try {
      const C = await vn(`/api/incus/${a}/${T.name}/${A}`, {
        method: "POST",
        body: "{}"
      });
      y({ ok: !0, text: `${A} ${T.name} — ${C.output.slice(0, 90)}` });
    } catch (C) {
      y({ ok: !1, text: `${A} ${T.name}: ${C.message}` });
    } finally {
      h(null), r?.(), setTimeout(() => y(null), 6e3);
    }
  }
  return /* @__PURE__ */ u.jsxs(Zt, { span: "wp-span-8", id: "card-incus", delay: 0.05, children: [
    /* @__PURE__ */ u.jsx(
      bi,
      {
        title: "Incus Containers & Virtual Machines",
        icon: /* @__PURE__ */ u.jsx(IS, { size: 17 }),
        kicker: l.status === "ok" ? `${v.total ?? x.length} instances · ${v.running ?? 0} running · ${v.snapshots ?? 0} snapshots · ${l.source}` : "incus list --format=json",
        right: /* @__PURE__ */ u.jsx(
          Pe,
          {
            tone: l.status === "ok" ? "live" : "idle",
            text: l.status === "ok" ? `${v.running ?? 0}/${v.total ?? x.length} UP` : la(l.status, l.reason),
            pulse: l.status === "ok"
          }
        )
      }
    ),
    l.status !== "ok" && /* @__PURE__ */ u.jsx(wi, { status: l.status, source: l.source, message: l.message, attempted: l.attempted, reason: l.reason }),
    l.status === "ok" && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsxs("div", { className: "wp-col wp-col--2to4 mb-4 gap-2.5", children: [
        /* @__PURE__ */ u.jsx(Do, { label: "running", value: String(v.running ?? 0), tone: "var(--c-ok)" }),
        /* @__PURE__ */ u.jsx(Do, { label: "stopped", value: String(v.stopped ?? 0), tone: "var(--c-idle)" }),
        /* @__PURE__ */ u.jsx(Do, { label: "memory in use", value: Ha(v.memory_bytes, 1), tone: "var(--c-live)" }),
        /* @__PURE__ */ u.jsx(
          Do,
          {
            label: "containers / vms",
            value: `${v.containers ?? 0} / ${v.virtual_machines ?? 0}`,
            tone: "var(--c-warn)"
          }
        )
      ] }),
      g && /* @__PURE__ */ u.jsxs("p", { className: "mb-3 flex items-start gap-2 rounded-[14px] p-3 text-[0.72rem] font-bold neu-inset", style: { color: "var(--ink-2)" }, children: [
        /* @__PURE__ */ u.jsx(Nd, { size: 14, className: "mt-0.5 shrink-0", style: { color: "var(--c-warn)" } }),
        a,
        " is monitored through host-agent.py, so lifecycle buttons are disabled here. Run the action on the host (",
        /* @__PURE__ */ u.jsxs("span", { className: "font-mono", children: [
          "incus ",
          "{action}",
          " ",
          "{name}"
        ] }),
        ") or switch the node to SSH mode to enable them."
      ] }),
      /* @__PURE__ */ u.jsx("div", { className: "wp-col wp-col--2 gap-3", children: x.map((T) => {
        const A = re.series(a, `incus.${h1(T.name)}.mem_bytes`), N = re.series(a, `incus.${h1(T.name)}.cpu_seconds`), C = lA(T.limits_memory), V = (T.status ?? "UNKNOWN").toUpperCase(), q = V === "RUNNING";
        return /* @__PURE__ */ u.jsxs(
          qn.div,
          {
            layout: !0,
            initial: { opacity: 0, y: 14 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
            className: "neu-inset flex flex-col gap-3 p-4",
            children: [
              /* @__PURE__ */ u.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
                /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ u.jsx("p", { className: "truncate text-[0.95rem] font-extrabold", children: T.name }),
                  /* @__PURE__ */ u.jsxs("p", { className: "num mt-0.5 truncate text-[0.66rem] font-bold ink-3", children: [
                    T.type === "virtual-machine" ? "VM" : "container",
                    " · ",
                    T.architecture ?? "—",
                    " · ",
                    T.project,
                    T.limits_cpu ? ` · ${T.limits_cpu} vCPU` : ""
                  ] })
                ] }),
                /* @__PURE__ */ u.jsx(Pe, { tone: q ? "ok" : "idle", text: V, pulse: q })
              ] }),
              /* @__PURE__ */ u.jsxs("div", { className: "flex flex-wrap gap-1.5", children: [
                (T.ipv4 ?? []).slice(0, 2).map((U) => /* @__PURE__ */ u.jsxs("span", { className: "num rounded-full neu-tile px-2 py-0.5 text-[0.62rem] font-bold", children: [
                  "v4 ",
                  U
                ] }, U)),
                (T.ipv6 ?? []).slice(0, 1).map((U) => /* @__PURE__ */ u.jsxs("span", { className: "num truncate rounded-full neu-tile px-2 py-0.5 text-[0.62rem] font-bold", children: [
                  "v6 ",
                  U.slice(0, 18),
                  "…"
                ] }, U)),
                /* @__PURE__ */ u.jsxs("span", { className: "num rounded-full neu-tile px-2 py-0.5 text-[0.62rem] font-bold ink-3", children: [
                  T.snapshots ?? 0,
                  " snap",
                  (T.snapshots ?? 0) === 1 ? "" : "s"
                ] }),
                T.gpu_devices?.length ? /* @__PURE__ */ u.jsxs("span", { className: "num rounded-full neu-tile px-2 py-0.5 text-[0.62rem] font-bold", style: { color: "var(--c-warn)" }, children: [
                  T.gpu_devices.length,
                  " gpu dev"
                ] }) : null
              ] }),
              /* @__PURE__ */ u.jsxs("div", { className: "wp-col wp-col--2 gap-3", children: [
                /* @__PURE__ */ u.jsxs("div", { children: [
                  /* @__PURE__ */ u.jsx(
                    qa,
                    {
                      value: T.memory_usage_bytes ?? 0,
                      max: C ?? Math.max(1, ...A.map((U) => U[1])) * 1.2,
                      tone: q ? "live" : "idle",
                      height: 6,
                      label: "live memory",
                      right: T.memory_usage_bytes === null ? "n/a" : Ha(T.memory_usage_bytes, 1)
                    }
                  ),
                  /* @__PURE__ */ u.jsxs("p", { className: "num mt-1.5 text-[0.62rem] font-bold ink-3", children: [
                    T.limits_memory ? `limit ${T.limits_memory}` : "no memory limit",
                    T.cpu_seconds !== null && T.cpu_seconds !== void 0 ? ` · cpu ${ge(T.cpu_seconds / 1e9, 1)}s` : ""
                  ] })
                ] }),
                /* @__PURE__ */ u.jsxs("div", { className: "neu-tile p-2", children: [
                  /* @__PURE__ */ u.jsxs("div", { className: "flex items-baseline justify-between", children: [
                    /* @__PURE__ */ u.jsx("span", { className: "label", children: "memory trend" }),
                    /* @__PURE__ */ u.jsxs("span", { className: "num text-[0.62rem] font-bold ink-3", children: [
                      A.length,
                      " pts"
                    ] })
                  ] }),
                  /* @__PURE__ */ u.jsx(bn, { points: A, tone: "live", height: 34, min: 0 })
                ] })
              ] }),
              /* @__PURE__ */ u.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                /* @__PURE__ */ u.jsx("div", { className: "flex gap-1.5", children: iA.map((U) => {
                  const H = g || d !== null || U.action === "start" && q || (U.action === "stop" || U.action === "restart") && !q;
                  return /* @__PURE__ */ u.jsxs(
                    "button",
                    {
                      disabled: H,
                      onClick: () => w(T, U.action),
                      className: "neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem] font-extrabold",
                      style: { color: H ? "var(--ink-3)" : U.tone },
                      children: [
                        d === `${T.name}:${U.action}` ? /* @__PURE__ */ u.jsx(Xl, { size: 12, className: "spin-slow" }) : U.icon,
                        U.label
                      ]
                    },
                    U.action
                  );
                }) }),
                /* @__PURE__ */ u.jsxs("span", { className: "num text-[0.62rem] font-bold ink-3", children: [
                  N.length ? `Δcpu ${ge((N[N.length - 1]?.[1] ?? 0) / 1e9, 1)}s` : "",
                  T.created_at ? ` · created ${T.created_at.slice(0, 10)}` : ""
                ] })
              ] })
            ]
          },
          T.name
        );
      }) }),
      /* @__PURE__ */ u.jsx(Hh, { children: m && /* @__PURE__ */ u.jsxs(
        qn.div,
        {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: 12 },
          className: "mt-4 flex items-center gap-2 rounded-[16px] p-3 text-[0.75rem] font-extrabold neu-tile",
          style: { color: m.ok ? "var(--c-ok)" : "var(--c-crit)" },
          children: [
            m.ok ? /* @__PURE__ */ u.jsx(j1, { size: 14 }) : /* @__PURE__ */ u.jsx(Nd, { size: 14 }),
            /* @__PURE__ */ u.jsx("span", { className: "min-w-0 break-words", style: { color: "var(--ink-2)" }, children: m.text })
          ]
        }
      ) })
    ] })
  ] });
}
function Do({ label: a, value: i, tone: r }) {
  return /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3", children: [
    /* @__PURE__ */ u.jsx("p", { className: "kpi text-[1.15rem]", style: { color: r }, children: i }),
    /* @__PURE__ */ u.jsx("p", { className: "label mt-0.5", children: a })
  ] });
}
function lA(a) {
  if (!a) return null;
  const i = /^(\d+(?:\.\d+)?)\s*([KMGT]?i?B)$/i.exec(a.trim());
  if (!i) return null;
  const r = {
    b: 1,
    kb: 1024,
    mb: 1024 ** 2,
    gb: 1024 ** 3,
    tb: 1024 ** 4,
    kib: 1024,
    mib: 1024 ** 2,
    gib: 1024 ** 3,
    tib: 1024 ** 4
  };
  return Number(i[1]) * (r[i[2].toLowerCase()] ?? 1);
}
function h1(a) {
  return (a || "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 64);
}
function rA({ nodeId: a }) {
  const i = wn(a, "incus"), r = ln(a), l = i.data?.instances?.length ?? 0;
  return l ? /* @__PURE__ */ u.jsxs("p", { className: "num mt-3 text-[0.65rem] font-bold ink-3", children: [
    l,
    " instances from ",
    i.source || "incus",
    " · last frame ",
    xi(r.snapshot?.ts)
  ] }) : null;
}
function oA({ nodeId: a, onOpenLogs: i }) {
  const r = wn(a, "services"), l = ln(a);
  l.version;
  const [f, d] = O.useState(""), [h, m] = O.useState([]), [y, x] = O.useState(null);
  O.useEffect(() => {
    vn(`/api/nodes/${a}/services`).then((N) => m(N.pinned ?? [])).catch(() => m([]));
  }, [a, l.snapshot?.ts]);
  const v = r.data?.services ?? [], g = r.data?.mode !== "systemd", w = r.data?.summary, T = f ? v.filter((N) => N.id.toLowerCase().includes(f.toLowerCase()) || N.name.toLowerCase().includes(f.toLowerCase())) : v;
  async function A(N) {
    x(N);
    try {
      const C = await vn(`/api/nodes/${a}/services/pin`, {
        method: "POST",
        body: JSON.stringify({ unit: N })
      });
      m(C.pinned ?? []);
    } finally {
      x(null);
    }
  }
  return /* @__PURE__ */ u.jsxs(Zt, { span: "wp-span-12", id: "card-services", delay: 0.06, children: [
    /* @__PURE__ */ u.jsx(
      bi,
      {
        title: "Systemd Services & Live Logs",
        icon: /* @__PURE__ */ u.jsx(bT, { size: 17 }),
        kicker: r.status === "ok" ? `${r.data.mode === "systemd" ? "systemctl list-units" : "process table"} · ${w.total ?? 0} units` : "systemctl / journalctl",
        right: /* @__PURE__ */ u.jsx(
          Pe,
          {
            tone: r.status === "ok" ? w.failed ? "warn" : "live" : "idle",
            text: r.status === "ok" ? `${w.active ?? 0} ACTIVE${w.failed ? ` · ${w.failed} FAILED` : ""}` : la(r.status, r.reason),
            pulse: r.status === "ok"
          }
        )
      }
    ),
    r.status !== "ok" && /* @__PURE__ */ u.jsx(wi, { status: r.status, source: r.source, message: r.message, attempted: r.attempted, reason: r.reason }),
    r.status === "ok" && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      r.message && /* @__PURE__ */ u.jsxs("p", { className: "mb-3 flex items-start gap-2 rounded-[14px] p-3 text-[0.72rem] font-bold neu-inset", style: { color: "var(--ink-2)" }, children: [
        /* @__PURE__ */ u.jsx(ZT, { size: 13, className: "mt-0.5 shrink-0", style: { color: "var(--c-warn)" } }),
        r.message
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "mb-3 flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsxs("div", { className: "flex flex-1 items-center gap-2 rounded-full neu-tile px-3 py-1.5", children: [
          /* @__PURE__ */ u.jsx(fh, { size: 13, className: "ink-3" }),
          /* @__PURE__ */ u.jsx(
            "input",
            {
              value: f,
              onChange: (N) => d(N.target.value),
              placeholder: "filter units",
              className: "w-full bg-transparent text-[0.78rem] font-bold outline-none",
              style: { color: "var(--ink)" }
            }
          ),
          f && /* @__PURE__ */ u.jsx("button", { onClick: () => d(""), className: "ink-3", "aria-label": "clear filter", children: /* @__PURE__ */ u.jsx(dh, { size: 13 }) })
        ] }),
        /* @__PURE__ */ u.jsxs("span", { className: "label whitespace-nowrap", children: [
          T.length,
          " shown"
        ] }),
        g && /* @__PURE__ */ u.jsx("span", { className: "label wp-hide-narrow", children: "pinned first" })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "space-y-2 pr-1", children: [
        T.map((N) => /* @__PURE__ */ u.jsx(
          cA,
          {
            row: N,
            nodeId: a,
            pinnedList: h,
            pending: y === N.id,
            onPin: () => A(N.id),
            onLogs: () => i(N.id)
          },
          N.id
        )),
        !T.length && /* @__PURE__ */ u.jsxs("p", { className: "label p-3", children: [
          "no units match “",
          f,
          "”"
        ] })
      ] })
    ] })
  ] });
}
function cA({
  row: a,
  nodeId: i,
  pinnedList: r,
  pending: l,
  onPin: f,
  onLogs: d
}) {
  const h = a.active_state === "active" && a.sub_state === "running", y = a.sub_state === "failed" ? "crit" : h ? "ok" : a.active_state === "active" ? "warn" : "idle", x = re.series(i, `service.${uA(a.id)}.mem_bytes`), v = a.pinned || r.includes(a.id);
  return /* @__PURE__ */ u.jsxs(
    "div",
    {
      className: `wp-service-row neu-tile grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3 ${v ? "is-pinned" : ""}`,
      children: [
        /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ u.jsx("span", { className: "h-1.5 w-1.5 shrink-0 rounded-full", style: { background: `var(--c-${y})` } }),
            /* @__PURE__ */ u.jsx("span", { className: "truncate text-[0.8rem] font-extrabold", children: a.id })
          ] }),
          /* @__PURE__ */ u.jsxs("p", { className: "num mt-1 truncate text-[0.65rem] font-bold ink-3", children: [
            a.active_state,
            "/",
            a.sub_state,
            a.main_pid ? ` · pid ${a.main_pid}` : "",
            a.memory_bytes ? ` · ${Ha(a.memory_bytes, 1)}` : "",
            a.n_restarts ? ` · ${a.n_restarts} restarts` : "",
            a.started_at ? ` · ${z4(a.started_at)}` : ""
          ] }),
          a.description && /* @__PURE__ */ u.jsx("p", { className: "mt-0.5 truncate text-[0.65rem] font-bold", style: { color: "var(--ink-3)" }, children: a.description })
        ] }),
        /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-2", children: [
          x.length > 1 && /* @__PURE__ */ u.jsx(bn, { points: x, tone: "live", height: 26, className: "wp-hide-narrow w-20", min: 0 }),
          /* @__PURE__ */ u.jsx(Pe, { tone: y, text: a.sub_state }),
          /* @__PURE__ */ u.jsx(
            "button",
            {
              onClick: f,
              disabled: l,
              title: v ? "unpin service" : "pin service to top",
              className: "neu-btn inline-flex h-8 w-8 items-center justify-center",
              style: { color: v ? "var(--c-live)" : "var(--ink-3)" },
              children: v ? /* @__PURE__ */ u.jsx(AT, { size: 13 }) : /* @__PURE__ */ u.jsx(_T, { size: 13 })
            }
          ),
          /* @__PURE__ */ u.jsx(
            "button",
            {
              onClick: d,
              title: "stream journalctl logs",
              className: "neu-btn inline-flex h-8 w-8 items-center justify-center",
              style: { color: "var(--c-live)" },
              children: /* @__PURE__ */ u.jsx(jd, { size: 13 })
            }
          )
        ] })
      ]
    }
  );
}
function uA(a) {
  return (a || "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 64);
}
function fA({
  nodeId: a,
  unit: i,
  onClose: r
}) {
  const [l, f] = O.useState([]), [d, h] = O.useState("loading"), [m, y] = O.useState(""), [x, v] = O.useState(""), [g, w] = O.useState(!1), [T, A] = O.useState(120), [N, C] = O.useState(!1), [V, q] = O.useState(""), U = O.useRef(null), H = O.useCallback(async () => {
    if (i) {
      C(!0);
      try {
        const G = await vn(
          `/api/nodes/${a}/logs/${encodeURIComponent(i)}?lines=${T}`
        );
        h(G.status), y(G.message ?? ""), v(G.data?.mode ?? ""), f(G.data?.entries ?? []);
      } catch (G) {
        h("error"), y(G.message), f([]);
      } finally {
        C(!1);
      }
    }
  }, [a, i, T]);
  O.useEffect(() => {
    f([]), h("loading"), H();
  }, [H]), O.useEffect(() => {
    if (!g || !i) return;
    const G = setInterval(H, 4e3);
    return () => clearInterval(G);
  }, [g, i, H]), O.useEffect(() => {
    const G = U.current;
    G && g && (G.scrollTop = G.scrollHeight);
  }, [l, g]), O.useEffect(() => {
    const G = (K) => {
      K.key === "Escape" && r();
    };
    return window.addEventListener("keydown", G), () => window.removeEventListener("keydown", G);
  }, [r]);
  const Z = V ? l.filter((G) => G.message.toLowerCase().includes(V.toLowerCase())) : l;
  return /* @__PURE__ */ u.jsx(Hh, { children: i && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
    /* @__PURE__ */ u.jsx(
      qn.div,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        onClick: r,
        className: "fixed inset-0 z-40",
        style: { background: "color-mix(in oklab, var(--bg) 62%, transparent)", backdropFilter: "blur(6px)" }
      },
      "scrim"
    ),
    /* @__PURE__ */ u.jsx(
      qn.aside,
      {
        initial: { x: "100%" },
        animate: { x: 0 },
        exit: { x: "100%" },
        transition: { type: "spring", stiffness: 120, damping: 22 },
        className: "fixed right-0 top-0 z-50 flex h-full w-full max-w-[640px] flex-col p-5",
        style: { background: "var(--bg)", boxShadow: "-24px 0 60px -30px rgba(0,0,0,.5)" },
        children: /* @__PURE__ */ u.jsxs("div", { className: "neu flex h-full flex-col overflow-hidden p-0", children: [
          /* @__PURE__ */ u.jsxs("header", { className: "flex items-start justify-between gap-4 p-5 pb-4", style: { borderBottom: "1px solid var(--hairline)" }, children: [
            /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ u.jsxs("p", { className: "label flex items-center gap-1.5", children: [
                /* @__PURE__ */ u.jsx(dT, { size: 12 }),
                " journalctl · ",
                a
              ] }),
              /* @__PURE__ */ u.jsx("h2", { className: "mt-1 truncate text-[1.15rem] font-extrabold", children: i }),
              /* @__PURE__ */ u.jsx("p", { className: "num mt-1 text-[0.68rem] font-bold ink-3", children: d === "loading" ? "fetching…" : `${Z.length} lines · mode ${x || "—"} · ${N ? "refreshing" : "idle"}` })
            ] }),
            /* @__PURE__ */ u.jsxs("div", { className: "flex shrink-0 items-center gap-2", children: [
              /* @__PURE__ */ u.jsxs(
                "button",
                {
                  onClick: () => w((G) => !G),
                  className: "neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem]",
                  style: { color: g ? "var(--c-live)" : "var(--ink-3)" },
                  children: [
                    /* @__PURE__ */ u.jsx(RT, { size: 12, className: g ? "live-dot" : "" }),
                    " follow"
                  ]
                }
              ),
              /* @__PURE__ */ u.jsxs(
                "button",
                {
                  onClick: H,
                  className: "neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem]",
                  style: { color: "var(--ink-2)" },
                  children: [
                    /* @__PURE__ */ u.jsx(dA, {}),
                    T,
                    " lines"
                  ]
                }
              ),
              /* @__PURE__ */ u.jsx("button", { onClick: r, className: "neu-btn inline-flex h-9 w-9 items-center justify-center", "aria-label": "close drawer", children: /* @__PURE__ */ u.jsx(dh, { size: 15 }) })
            ] })
          ] }),
          /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-2 px-5 py-3", style: { borderBottom: "1px solid var(--hairline)" }, children: [
            /* @__PURE__ */ u.jsxs("div", { className: "flex flex-1 items-center gap-2 rounded-full neu-inset px-3 py-1.5", children: [
              /* @__PURE__ */ u.jsx(fh, { size: 13, className: "ink-3" }),
              /* @__PURE__ */ u.jsx(
                "input",
                {
                  value: V,
                  onChange: (G) => q(G.target.value),
                  placeholder: "grep this log",
                  className: "w-full bg-transparent text-[0.76rem] font-bold outline-none",
                  style: { color: "var(--ink)" }
                }
              )
            ] }),
            /* @__PURE__ */ u.jsx(
              "select",
              {
                value: T,
                onChange: (G) => A(Number(G.target.value)),
                className: "num rounded-full neu-inset px-3 py-1.5 text-[0.7rem] font-extrabold outline-none",
                style: { color: "var(--ink-2)" },
                children: [50, 100, 120, 200, 400, 800].map((G) => /* @__PURE__ */ u.jsx("option", { value: G, children: G }, G))
              }
            )
          ] }),
          d !== "ok" && d !== "loading" && /* @__PURE__ */ u.jsxs("p", { className: "mx-5 mt-4 rounded-[14px] p-3 text-[0.75rem] font-bold neu-inset", style: { color: "var(--c-warn)" }, children: [
            G4(d),
            ": ",
            m || "the collector returned no log lines"
          ] }),
          /* @__PURE__ */ u.jsx("div", { ref: U, className: "flex-1 overflow-y-auto px-5 py-4", children: d === "loading" ? /* @__PURE__ */ u.jsx("div", { className: "space-y-2", children: Array.from({ length: 8 }).map((G, K) => /* @__PURE__ */ u.jsx("div", { className: "h-6 rounded-[10px] neu-inset sweep" }, K)) }) : Z.length ? /* @__PURE__ */ u.jsx("ol", { className: "space-y-1", children: Z.map((G, K) => /* @__PURE__ */ u.jsxs("li", { className: "grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-[10px] px-2 py-1 hover:neu-tile", children: [
            /* @__PURE__ */ u.jsx("span", { className: "num text-[0.66rem] font-bold", style: { color: "var(--ink-3)" }, children: G.ts ? String(G.ts).slice(5, 19) : `#${K}` }),
            /* @__PURE__ */ u.jsx(
              "span",
              {
                className: "whitespace-pre-wrap break-words font-mono text-[0.74rem] font-semibold leading-snug",
                style: {
                  color: G.level === "error" ? "var(--c-crit)" : G.level === "warn" ? "var(--c-warn)" : "var(--ink-2)"
                },
                children: G.message
              }
            )
          ] }, K)) }) : /* @__PURE__ */ u.jsxs("p", { className: "text-[0.78rem] font-bold ink-3", children: [
            "No log lines for ",
            i,
            ". ",
            m,
            " — on a host with journald (e.g. a host running the agent) this drawer streams real ",
            /* @__PURE__ */ u.jsxs("span", { className: "font-mono", children: [
              "journalctl -u ",
              i
            ] }),
            " output."
          ] }) }),
          /* @__PURE__ */ u.jsxs("footer", { className: "flex items-center justify-between gap-3 px-5 py-3 text-[0.65rem] font-bold ink-3", style: { borderTop: "1px solid var(--hairline)" }, children: [
            /* @__PURE__ */ u.jsxs("span", { className: "num", children: [
              ge(l.length, 0),
              " lines buffered · follow ",
              g ? "on (4s)" : "off"
            ] }),
            /* @__PURE__ */ u.jsxs("span", { className: "num", children: [
              "GET /api/nodes/",
              a,
              "/logs/",
              i
            ] })
          ] })
        ] })
      },
      "drawer"
    )
  ] }) });
}
function dA() {
  return /* @__PURE__ */ u.jsxs("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.4", strokeLinecap: "round", children: [
    /* @__PURE__ */ u.jsx("path", { d: "M21 12a9 9 0 1 1-3-6.7L21 8" }),
    /* @__PURE__ */ u.jsx("path", { d: "M21 3v5h-5" })
  ] });
}
const hA = [
  { value: "local", label: "Local (this machine)", hint: "collectors run inside the FastAPI process" },
  { value: "ssh", label: "SSH into host", hint: "same collectors, wrapped in ssh — needs key auth" },
  { value: "agent_poll", label: "host-agent (dashboard polls)", hint: "agent serves :8091/telemetry.json, backend pulls it" },
  { value: "agent_push", label: "host-agent (agent pushes)", hint: "agent POSTs /api/agent/push every 1.5s" }
], m1 = {
  name: "",
  host: "",
  mode: "agent_poll",
  description: "",
  enabled: 1,
  ssh_port: 22,
  ssh_user: "",
  agent_port: 8091,
  bmc_host: "",
  bmc_user: "",
  bmc_password: "",
  bmc_interface: "lanplus",
  redfish_url: "",
  redfish_user: "",
  redfish_password: ""
};
function mA({
  open: a,
  node: i,
  onClose: r,
  onSaved: l
}) {
  const [f, d] = O.useState(m1), [h, m] = O.useState(null), [y, x] = O.useState(!1), [v, g] = O.useState(null), [w, T] = O.useState({}), [A, N] = O.useState(!1), [C, V] = O.useState(!1), [q, U] = O.useState("");
  function H($) {
    const Le = $.message;
    m(Le);
    const me = $ instanceof Ab;
    V(me ? $.needsAdmin : /invalid X-Admin-Token/i.test(Le));
  }
  function Z() {
    d1(q.trim() || null), U(""), V(!1), m(null);
  }
  async function G() {
    if (i) {
      m(null);
      try {
        const $ = await vn(`/api/nodes/${i.id}/register`, {
          method: "POST",
          body: JSON.stringify({ server: Xh() })
        });
        T({ command: $.command });
      } catch ($) {
        H($), T({ note: $.message });
      }
    }
  }
  async function K() {
    if (w.command)
      try {
        await navigator.clipboard.writeText(w.command), N(!0), setTimeout(() => N(!1), 4e3);
      } catch {
        T({ ...w, note: "clipboard blocked — select the text and copy manually" });
      }
  }
  O.useEffect(() => {
    a && (m(null), g(null), T({}), N(!1), d(
      i ? {
        ...i,
        bmc_password: "",
        redfish_password: "",
        agent_token: ""
      } : { ...m1 }
    ));
  }, [a, i]), O.useEffect(() => {
    const $ = (Le) => Le.key === "Escape" && r();
    return a && window.addEventListener("keydown", $), () => window.removeEventListener("keydown", $);
  }, [a, r]);
  const Y = ($, Le) => d((me) => ({ ...me, [$]: Le }));
  async function ae() {
    x(!0), m(null);
    try {
      i ? await vn(`/api/nodes/${i.id}`, { method: "PUT", body: JSON.stringify(f) }) : await vn("/api/nodes", { method: "POST", body: JSON.stringify(f) }), l(), r();
    } catch ($) {
      H($);
    } finally {
      x(!1);
    }
  }
  async function Q() {
    if (i) {
      m(null);
      try {
        await vn(`/api/nodes/${i.id}`, { method: "DELETE" }), l(), r();
      } catch ($) {
        H($);
      }
    }
  }
  async function ce() {
    if (i)
      try {
        const $ = await vn(`/api/nodes/${i.id}/token`, { method: "POST" });
        g($.token), T({});
      } catch ($) {
        H($);
      }
  }
  return /* @__PURE__ */ u.jsx(Hh, { children: a && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
    /* @__PURE__ */ u.jsx(
      qn.div,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        onClick: r,
        className: "fixed inset-0 z-40",
        style: { background: "color-mix(in oklab, var(--bg) 65%, transparent)", backdropFilter: "blur(7px)" }
      },
      "backdrop"
    ),
    /* @__PURE__ */ u.jsx("div", { className: "fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8", children: /* @__PURE__ */ u.jsxs(
      qn.div,
      {
        initial: { opacity: 0, y: 40, scale: 0.97 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 24, scale: 0.98 },
        transition: { type: "spring", stiffness: 140, damping: 20 },
        className: "neu w-full max-w-3xl p-6 sm:p-8",
        children: [
          /* @__PURE__ */ u.jsxs("header", { className: "mb-6 flex items-start justify-between gap-4", children: [
            /* @__PURE__ */ u.jsxs("div", { children: [
              /* @__PURE__ */ u.jsxs("p", { className: "label flex items-center gap-1.5", children: [
                /* @__PURE__ */ u.jsx(La, { size: 12 }),
                " node registry · sqlite"
              ] }),
              /* @__PURE__ */ u.jsx("h2", { className: "mt-1 text-[1.4rem] font-extrabold", children: i ? `Edit ${i.name}` : "Add Node / BMC" }),
              /* @__PURE__ */ u.jsx("p", { className: "mt-1 max-w-md text-[0.76rem] font-bold ink-3", children: i ? "Secrets are stored server-side; leave a credential blank to keep the existing value." : "Pre-configured nodes stream live the moment an agent or collector can reach them." })
            ] }),
            /* @__PURE__ */ u.jsx("button", { onClick: r, className: "neu-btn h-9 w-9 shrink-0 items-center justify-center", "aria-label": "close", children: /* @__PURE__ */ u.jsx(dh, { size: 16 }) })
          ] }),
          /* @__PURE__ */ u.jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: [
            /* @__PURE__ */ u.jsx(mn, { label: "Node name", value: String(f.name ?? ""), onChange: ($) => Y("name", $), placeholder: "my-workstation" }),
            /* @__PURE__ */ u.jsx(mn, { label: "Host / address", value: String(f.host ?? ""), onChange: ($) => Y("host", $), placeholder: "192.168.1.50" }),
            /* @__PURE__ */ u.jsx("div", { className: "sm:col-span-2", children: /* @__PURE__ */ u.jsx(mn, { label: "Description", value: String(f.description ?? ""), onChange: ($) => Y("description", $), placeholder: "AMD Ryzen 9 / 4× RTX PRO Blackwell / ZFS" }) }),
            /* @__PURE__ */ u.jsxs("div", { className: "sm:col-span-2", children: [
              /* @__PURE__ */ u.jsx("span", { className: "label", children: "Collection mode" }),
              /* @__PURE__ */ u.jsx("div", { className: "mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2", children: hA.map(($) => /* @__PURE__ */ u.jsxs(
                "button",
                {
                  onClick: () => Y("mode", $.value),
                  className: `rounded-[16px] p-3 text-left transition-all ${f.mode === $.value ? "neu-inset" : "neu-tile"}`,
                  children: [
                    /* @__PURE__ */ u.jsx("p", { className: "text-[0.8rem] font-extrabold", style: { color: f.mode === $.value ? "var(--c-live)" : "var(--ink)" }, children: $.label }),
                    /* @__PURE__ */ u.jsx("p", { className: "mt-0.5 text-[0.68rem] font-bold ink-3", children: $.hint })
                  ]
                },
                $.value
              )) })
            ] }),
            (f.mode === "agent_poll" || f.mode === "agent_push") && /* @__PURE__ */ u.jsxs("div", { className: "sm:col-span-2 rounded-[18px] p-4 neu-tile", children: [
              /* @__PURE__ */ u.jsxs("p", { className: "label flex items-center gap-1.5", children: [
                /* @__PURE__ */ u.jsx(vT, { size: 12 }),
                " host-agent"
              ] }),
              /* @__PURE__ */ u.jsxs("div", { className: "mt-2 grid grid-cols-2 gap-3", children: [
                /* @__PURE__ */ u.jsx(p1, { label: "Agent port", value: Number(f.agent_port ?? 8091), onChange: ($) => Y("agent_port", $) }),
                /* @__PURE__ */ u.jsx("div", { className: "flex items-end", children: /* @__PURE__ */ u.jsx("p", { className: "num text-[0.68rem] font-bold ink-3", children: i?.agent_token_set || i?.has_agent_token ? "token set — rotate to replace" : "no token: any agent claiming this node id is accepted" }) })
              ] }),
              /* @__PURE__ */ u.jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-2", children: [
                i && /* @__PURE__ */ u.jsx("button", { onClick: ce, className: "neu-btn px-3 py-1.5 text-[0.7rem]", children: "Rotate token" }),
                v && /* @__PURE__ */ u.jsx("code", { className: "num rounded-full neu-inset px-3 py-1.5 text-[0.68rem]", style: { color: "var(--c-warn)" }, children: v }),
                i && !v && /* @__PURE__ */ u.jsx("button", { onClick: G, className: "neu-btn px-3 py-1.5 text-[0.7rem]", children: "Get install command" })
              ] }),
              w.command ? /* @__PURE__ */ u.jsxs("div", { className: "mt-3", children: [
                /* @__PURE__ */ u.jsxs("p", { className: "label", children: [
                  "paste on ",
                  i?.id ?? f.id,
                  " — stdlib python3 only, no pip"
                ] }),
                /* @__PURE__ */ u.jsx("pre", { className: "num mt-1.5 overflow-x-auto rounded-[16px] p-3 text-[0.66rem] leading-relaxed neu-inset", children: w.command }),
                /* @__PURE__ */ u.jsxs("div", { className: "mt-2 flex flex-wrap items-center gap-2", children: [
                  /* @__PURE__ */ u.jsx("button", { onClick: K, className: "neu-btn px-3 py-1.5 text-[0.7rem]", children: A ? "Copied" : "Copy command" }),
                  A && /* @__PURE__ */ u.jsx("span", { className: "num text-[0.66rem] font-bold ink-3", children: "token is shown once — it is not stored retrievably" })
                ] }),
                /* @__PURE__ */ u.jsx("p", { className: "num mt-2 break-all text-[0.64rem] font-bold ink-3", children: "saves the token in ~/.config/workstation-pulse/agent-<node>.env (0600), not in the unit file" })
              ] }) : /* @__PURE__ */ u.jsx("p", { className: "num mt-3 break-all text-[0.66rem] font-bold ink-3", children: w.note ?? "Save the node, then “Get install command” mints its token and prints the one-line installer." })
            ] }),
            f.mode === "ssh" && /* @__PURE__ */ u.jsxs("div", { className: "sm:col-span-2 grid grid-cols-2 gap-3", children: [
              /* @__PURE__ */ u.jsx(mn, { label: "SSH user", value: String(f.ssh_user ?? ""), onChange: ($) => Y("ssh_user", $), placeholder: "root" }),
              /* @__PURE__ */ u.jsx(p1, { label: "SSH port", value: Number(f.ssh_port ?? 22), onChange: ($) => Y("ssh_port", $) })
            ] }),
            /* @__PURE__ */ u.jsxs("div", { className: "sm:col-span-2 mt-2", children: [
              /* @__PURE__ */ u.jsxs("p", { className: "label flex items-center gap-1.5", children: [
                /* @__PURE__ */ u.jsx(Hn, { size: 12 }),
                " BMC / IPMI + Redfish"
              ] }),
              /* @__PURE__ */ u.jsxs("div", { className: "mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2", children: [
                /* @__PURE__ */ u.jsx(mn, { label: "BMC host", value: String(f.bmc_host ?? ""), onChange: ($) => Y("bmc_host", $), placeholder: "192.168.1.200" }),
                /* @__PURE__ */ u.jsx(mn, { label: "IPMI interface", value: String(f.bmc_interface ?? "lanplus"), onChange: ($) => Y("bmc_interface", $), placeholder: "lanplus" }),
                /* @__PURE__ */ u.jsx(mn, { label: "BMC user", value: String(f.bmc_user ?? ""), onChange: ($) => Y("bmc_user", $), placeholder: "ADMIN" }),
                /* @__PURE__ */ u.jsx(
                  mn,
                  {
                    label: `BMC password${i?.bmc_password_set ? " (stored)" : ""}`,
                    type: "password",
                    value: f.bmc_password,
                    onChange: ($) => Y("bmc_password", $),
                    secretSet: !!i?.bmc_password_set
                  }
                ),
                /* @__PURE__ */ u.jsx(mn, { label: "Redfish URL", value: String(f.redfish_url ?? ""), onChange: ($) => Y("redfish_url", $), placeholder: "https://192.168.1.200" }),
                /* @__PURE__ */ u.jsx(mn, { label: "Redfish user", value: String(f.redfish_user ?? ""), onChange: ($) => Y("redfish_user", $), placeholder: "optional" }),
                /* @__PURE__ */ u.jsx(
                  mn,
                  {
                    label: `Redfish password${i?.redfish_password_set ? " (stored)" : ""}`,
                    type: "password",
                    value: f.redfish_password,
                    onChange: ($) => Y("redfish_password", $),
                    secretSet: !!i?.redfish_password_set
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ u.jsxs("label", { className: "sm:col-span-2 flex items-center gap-3 text-[0.78rem] font-extrabold", children: [
              /* @__PURE__ */ u.jsx(
                "input",
                {
                  type: "checkbox",
                  checked: Number(f.enabled ?? 1) === 1,
                  onChange: ($) => Y("enabled", $.target.checked ? 1 : 0),
                  className: "h-4 w-4 accent-[var(--c-live)]"
                }
              ),
              "collect telemetry for this node"
            ] })
          ] }),
          h && /* @__PURE__ */ u.jsx("p", { className: "mt-4 rounded-[14px] p-3 text-[0.75rem] font-bold neu-inset", style: { color: "var(--c-crit)" }, children: h }),
          C && /* @__PURE__ */ u.jsxs("div", { className: "mt-3 rounded-[16px] p-3 neu-tile", children: [
            /* @__PURE__ */ u.jsx("p", { className: "label", children: "Collector is LAN-bound: config changes need the WP_ADMIN_TOKEN" }),
            /* @__PURE__ */ u.jsxs("div", { className: "mt-2 flex flex-wrap items-center gap-2", children: [
              /* @__PURE__ */ u.jsx(
                "input",
                {
                  type: "password",
                  value: q,
                  onChange: ($) => U($.target.value),
                  placeholder: "paste the collector admin credential",
                  "aria-label": "collector admin credential",
                  className: "num min-w-[16rem] flex-1 rounded-[14px] px-3 py-2 text-[0.72rem] font-bold neu-inset"
                }
              ),
              /* @__PURE__ */ u.jsx("button", { onClick: Z, className: "neu-btn px-3 py-1.5 text-[0.7rem]", children: "Unlock" }),
              kb() && /* @__PURE__ */ u.jsx("button", { onClick: () => {
                d1(null), U("");
              }, className: "neu-btn px-3 py-1.5 text-[0.7rem]", children: "Forget" })
            ] }),
            /* @__PURE__ */ u.jsx("p", { className: "num mt-2 text-[0.64rem] font-bold ink-3", children: "kept in sessionStorage for this tab only; sent as X-Admin-Token, never in a URL" })
          ] }),
          /* @__PURE__ */ u.jsxs("footer", { className: "mt-6 flex items-center justify-between gap-3", children: [
            i ? /* @__PURE__ */ u.jsxs("button", { onClick: Q, className: "neu-btn inline-flex items-center gap-1.5 px-4 py-2 text-[0.74rem]", style: { color: "var(--c-crit)" }, children: [
              /* @__PURE__ */ u.jsx(M1, { size: 13 }),
              " Remove node"
            ] }) : /* @__PURE__ */ u.jsx("span", { className: "label", children: "new nodes appear in the selector immediately" }),
            /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ u.jsx("button", { onClick: r, className: "neu-btn px-4 py-2 text-[0.74rem]", style: { color: "var(--ink-2)" }, children: "Cancel" }),
              /* @__PURE__ */ u.jsxs(
                "button",
                {
                  onClick: ae,
                  disabled: y || !f.name,
                  className: "neu-btn inline-flex items-center gap-1.5 px-4 py-2 text-[0.74rem]",
                  style: { color: "var(--c-live)" },
                  children: [
                    i ? /* @__PURE__ */ u.jsx(UT, { size: 13 }) : /* @__PURE__ */ u.jsx(uh, { size: 13 }),
                    y ? "saving…" : i ? "Save changes" : "Add node"
                  ]
                }
              )
            ] })
          ] })
        ]
      },
      "modal"
    ) })
  ] }) });
}
function mn({
  label: a,
  value: i,
  onChange: r,
  placeholder: l,
  type: f = "text",
  secretSet: d
}) {
  const h = i === null;
  return /* @__PURE__ */ u.jsxs("label", { className: "block", children: [
    /* @__PURE__ */ u.jsx("span", { className: "label", children: a }),
    /* @__PURE__ */ u.jsx(
      "input",
      {
        type: f,
        value: h ? "" : i ?? "",
        placeholder: d && !h && !i ? "•••••••• blank keeps it" : l,
        onChange: (m) => r(m.target.value),
        className: `neu-field mt-1.5 text-[0.8rem] ${h ? "opacity-50 line-through" : ""}`,
        autoComplete: "off"
      }
    ),
    d ? /* @__PURE__ */ u.jsx(
      "button",
      {
        type: "button",
        onClick: () => r(h ? "" : null),
        className: "mt-1 text-[0.68rem] font-extrabold uppercase tracking-wider opacity-70 hover:opacity-100",
        children: h ? "keep stored value" : "clear stored value"
      }
    ) : null
  ] });
}
function p1({ label: a, value: i, onChange: r }) {
  return /* @__PURE__ */ u.jsxs("label", { className: "block", children: [
    /* @__PURE__ */ u.jsx("span", { className: "label", children: a }),
    /* @__PURE__ */ u.jsx(
      "input",
      {
        type: "number",
        value: i,
        onChange: (l) => r(Number(l.target.value)),
        className: "neu-field num mt-1.5 text-[0.8rem]"
      }
    )
  ] });
}
class pn extends O.Component {
  state = { error: null };
  static getDerivedStateFromError(i) {
    return { error: i };
  }
  componentDidCatch(i, r) {
    console.error(`[card ${this.props.label ?? "?"}]`, i, r.componentStack);
  }
  render() {
    return this.state.error ? /* @__PURE__ */ u.jsxs("div", { className: "p-4", children: [
      /* @__PURE__ */ u.jsxs("p", { className: "label", style: { color: "var(--c-crit)" }, children: [
        "render error",
        this.props.label ? ` · ${this.props.label}` : ""
      ] }),
      /* @__PURE__ */ u.jsx("p", { className: "mt-2 text-[0.78rem] font-bold", style: { color: "var(--ink-2)" }, children: this.state.error.message }),
      /* @__PURE__ */ u.jsx("pre", { className: "num mt-2 overflow-auto text-[0.6rem] ink-3", children: (this.state.error.stack ?? "").split(`
`).slice(1, 6).join(`
`) }),
      /* @__PURE__ */ u.jsx("button", { className: "neu-btn mt-3 px-3 py-1.5 text-[0.7rem]", onClick: () => this.setState({ error: null }), children: "retry" })
    ] }) : this.props.children;
  }
}
let tc = {
  apply: (a) => {
    document.documentElement.dataset.theme = a;
    try {
      localStorage.setItem("wp-theme", a);
    } catch {
    }
  },
  read: () => {
    try {
      const a = localStorage.getItem("wp-theme");
      return a === "light" || a === "dark" ? a : null;
    } catch {
      return null;
    }
  }
};
function pA(a) {
  tc = { ...tc, ...a };
}
function Eb(a) {
  tc.apply(a);
}
function $h() {
  return tc.read() ?? "dark";
}
const gA = {
  thermal: bs,
  vram: jt,
  util: jt,
  power: bs,
  memory: jt,
  swap: jt,
  load: jt,
  disk: Al,
  zpool: Al,
  zfs_capacity: Al,
  nvme: Al,
  fan: jt,
  psu: bs,
  uptime: jt,
  offline: Al,
  no_data: Hn
}, vA = {
  thermal: "thermal",
  vram: "VRAM",
  util: "utilisation",
  power: "power draw",
  memory: "memory",
  swap: "swap",
  load: "load",
  disk: "capacity",
  zpool: "ZFS pool",
  zfs_capacity: "ZFS capacity",
  nvme: "NVMe",
  fan: "fan",
  psu: "PSU",
  uptime: "uptime",
  offline: "telemetry",
  no_data: "no data"
};
function yA(a) {
  return re.nodes.find((i) => i.id === a)?.name ?? a;
}
function xA(a) {
  const i = a.unit === "C" ? "°C" : a.unit === "%" ? "%" : a.unit === "W" ? " W" : a.unit === "RPM" ? " RPM" : a.unit === "x" ? "×" : a.unit === "s" ? "s" : "";
  return `${typeof a.value == "number" ? a.value.toLocaleString(void 0, { maximumFractionDigits: 1 }) : String(a.value)}${i}`;
}
function g1(a) {
  return typeof a == "number" ? a.toLocaleString(void 0, { maximumFractionDigits: 2 }) : String(a);
}
function bA({ onPickNode: a }) {
  const i = Nb(), r = [];
  for (const [d, h] of Object.entries(i))
    for (const m of h.alerts ?? []) r.push({ nodeId: d, alert: m });
  r.sort((d, h) => {
    const m = { crit: 0, warn: 1, ok: 2 };
    return (m[d.alert.severity] ?? 2) - (m[h.alert.severity] ?? 2) || d.nodeId.localeCompare(h.nodeId);
  });
  const l = r.filter((d) => d.alert.severity === "crit").length, f = r.filter((d) => d.alert.severity === "warn").length;
  return /* @__PURE__ */ u.jsxs(Zt, { span: "wp-span-12", delay: 0.03, children: [
    /* @__PURE__ */ u.jsxs("div", { className: "mb-4 flex flex-wrap items-center justify-between gap-3", children: [
      /* @__PURE__ */ u.jsxs("p", { className: "card-title flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsx(Hn, { size: 15 }),
        " Alert center"
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsx(Pe, { tone: l ? "crit" : f ? "warn" : "ok", text: `${l} crit · ${f} warn`, pulse: l > 0 }),
        /* @__PURE__ */ u.jsx("span", { className: "label", children: "rules evaluated by the collector, not the browser" })
      ] })
    ] }),
    r.length === 0 ? /* @__PURE__ */ u.jsxs("div", { className: "neu-inset flex items-center gap-3 p-4", children: [
      /* @__PURE__ */ u.jsx(jt, { size: 16, style: { color: "var(--c-ok)" } }),
      /* @__PURE__ */ u.jsxs("p", { className: "text-[0.8rem] font-bold ink-2", children: [
        "No rules firing across ",
        Object.keys(i).length || re.nodes.length,
        " nodes. Thresholds come from",
        /* @__PURE__ */ u.jsx("span", { className: "font-mono", children: " backend/app/config.py" }),
        " and are published to this UI, so colours and alerts cannot drift apart."
      ] })
    ] }) : /* @__PURE__ */ u.jsx("div", { className: "wp-col wp-col--2to3 gap-2.5", children: r.map(({ nodeId: d, alert: h }) => {
      const m = gA[h.rule] ?? Nd, y = B4(h.severity);
      return /* @__PURE__ */ u.jsxs(
        "button",
        {
          onClick: () => a(d),
          className: "wp-alert-tile neu-tile p-3.5 text-left",
          children: [
            /* @__PURE__ */ u.jsxs("div", { className: "flex items-start justify-between gap-2", children: [
              /* @__PURE__ */ u.jsxs("span", { className: "flex min-w-0 items-center gap-2", children: [
                /* @__PURE__ */ u.jsx(m, { size: 14, style: { color: `var(--c-${y})` } }),
                /* @__PURE__ */ u.jsx("span", { className: "truncate text-[0.8rem] font-extrabold", children: vA[h.rule] ?? h.rule })
              ] }),
              /* @__PURE__ */ u.jsx("span", { className: "kpi shrink-0 text-[0.95rem]", style: { color: `var(--c-${y})` }, children: xA(h) })
            ] }),
            /* @__PURE__ */ u.jsx("p", { className: "mt-1.5 truncate text-[0.72rem] font-bold ink-2", children: h.label }),
            /* @__PURE__ */ u.jsxs("p", { className: "num mt-1 truncate text-[0.62rem] font-bold ink-3", children: [
              yA(d),
              " · warn ",
              g1(h.warn),
              " · crit ",
              g1(h.crit),
              h.severity === "warn" && h.unit === "s" ? ` · ${xi(Date.now() / 1e3 - Number(h.value))} ago` : ""
            ] }),
            h.note && /* @__PURE__ */ u.jsx("p", { className: "mt-1.5 text-[0.66rem] font-bold", style: { color: `var(--c-${y})` }, children: h.note })
          ]
        },
        `${d}:${h.metric}`
      );
    }) })
  ] });
}
const wA = [{ label: "5m", seconds: 300 }, { label: "15m", seconds: 900 }, { label: "30m", seconds: 1800 }, { label: "1h", seconds: 3600 }, { label: "6h", seconds: 21600 }, { label: "24h", seconds: 86400 }], ih = ["system", "thermals", "gpus", "bmc", "incus", "services"], v1 = [
  { id: "overview", label: "Overview", icon: /* @__PURE__ */ u.jsx(ch, { size: 13 }) },
  { id: "compute", label: "Compute & GPUs", icon: /* @__PURE__ */ u.jsx(gi, { size: 13 }) },
  { id: "network", label: "Network & Bridges", icon: /* @__PURE__ */ u.jsx(Td, { size: 13 }) },
  { id: "containers", label: "Containers & Services", icon: /* @__PURE__ */ u.jsx(rh, { size: 13 }) },
  { id: "hardware", label: "Hardware / BMC", icon: /* @__PURE__ */ u.jsx(La, { size: 13 }) },
  { id: "nodes", label: "Nodes & Settings", icon: /* @__PURE__ */ u.jsx(Hn, { size: 13 }) }
], SA = {
  overview: ["system", "thermals"],
  compute: ["system", "gpus"],
  network: [],
  containers: ["incus", "services"],
  hardware: ["bmc"],
  nodes: ["system", "thermals", "gpus", "bmc", "incus", "services"]
};
function TA(a, i, r) {
  const f = SA[a].filter((d) => i?.sections?.[d]?.status !== "ok");
  return a === "overview" && r > 0 ? { badge: `${r} alert${r === 1 ? "" : "s"}`, badgeTone: "crit" } : f.length ? { badge: `${f.length} gap${f.length === 1 ? "" : "s"}`, badgeTone: "warn" } : {};
}
function jA({ focusNodeId: a, onboarding: i } = {}) {
  const [r, l] = O.useState($h), [f, d] = O.useState([]), [h, m] = O.useState(""), [y, x] = O.useState(900), [v, g] = O.useState("overview"), [w, T] = O.useState(!1), [A, N] = O.useState(null), [C, V] = O.useState(null), [q, U] = O.useState(!1), H = P4();
  O.useEffect(() => {
    Eb(r);
  }, [r]);
  const Z = O.useCallback(() => {
    vn("/api/nodes").then((F) => {
      d(F.nodes), re.setNodes(F.nodes), m((ut) => a && F.nodes.some((k) => k.id === a) ? a : ut && F.nodes.some((k) => k.id === ut) ? ut : F.nodes[0]?.id ?? "");
    }).catch(() => d([]));
  }, []);
  O.useEffect(() => {
    Z();
  }, [Z, a]), O.useEffect(() => H(y), [y, H]), aA({ nodeIds: [], windowSeconds: y }), Ns();
  const G = f.find((F) => F.id === h) ?? null, K = O.useRef(null), Y = X4(K), ae = O.useMemo(() => Y.container ? { current: Y.container } : null, [Y.container]), { scrollYProgress: Q } = A4(ae ? { container: ae, axis: "y" } : { axis: "y" }), ce = C4(Q, { stiffness: 90, damping: 22 }), [$, Le] = O.useState(!1);
  i4(Q, "change", (F) => Le(F > 0.012));
  const me = Ns(), Ae = me.status === "open" ? "live" : me.status === "reconnecting" ? "warn" : "idle", oe = ln(h || null)?.snapshot ?? null, I = Nb(), pe = Object.values(I).reduce((F, ut) => F + (ut.alerts?.length ?? 0), 0), xe = v1.map((F) => ({ ...F, ...TA(F.id, oe, pe) }));
  return /* @__PURE__ */ u.jsx(Tb.Provider, { value: Y, children: /* @__PURE__ */ u.jsxs("div", { ref: K, className: "min-h-full", children: [
    /* @__PURE__ */ u.jsx(qn.div, { className: "wp-progress-rail", style: { scaleX: ce } }),
    /* @__PURE__ */ u.jsxs("header", { className: `wp-topbar ${$ ? "is-scrolled" : ""}`, children: [
      /* @__PURE__ */ u.jsxs("div", { className: "wp-topbar-inner", children: [
        /* @__PURE__ */ u.jsxs("div", { className: "wp-topbar-brand", children: [
          /* @__PURE__ */ u.jsx("span", { className: "wp-topbar-icon", style: { color: "var(--c-live)" }, children: /* @__PURE__ */ u.jsx(jt, { size: 16 }) }),
          /* @__PURE__ */ u.jsx("span", { className: "wp-wordmark", children: "Workstation Pulse" })
        ] }),
        /* @__PURE__ */ u.jsxs("div", { className: "wp-topbar-node relative", children: [
          /* @__PURE__ */ u.jsxs("button", { onClick: () => U((F) => !F), className: "neu-btn wp-topbar-node-btn", children: [
            /* @__PURE__ */ u.jsx(La, { size: 13, style: { color: "var(--c-live)" } }),
            /* @__PURE__ */ u.jsx("span", { className: "min-w-0 flex-1 truncate", children: G?.name ?? "select node" }),
            /* @__PURE__ */ u.jsx(oh, { size: 12, className: `ink-3 transition-transform ${q ? "rotate-180" : ""}` })
          ] }),
          q && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
            /* @__PURE__ */ u.jsx("div", { className: "fixed inset-0 z-40", onClick: () => U(!1) }),
            /* @__PURE__ */ u.jsx(qn.ul, { initial: { opacity: 0, y: -8 }, animate: { opacity: 1, y: 0 }, className: "wp-topbar-dropdown absolute right-0 z-50 mt-1 overflow-hidden rounded-[14px] p-1.5 neu", children: f.map((F) => /* @__PURE__ */ u.jsx("li", { children: /* @__PURE__ */ u.jsxs("button", { onClick: () => {
              m(F.id), U(!1);
            }, className: "flex w-full items-center gap-2 rounded-[10px] px-2.5 py-1.5 text-left hover:neu-tile", style: { background: F.id === h ? "var(--track)" : "transparent" }, children: [
              /* @__PURE__ */ u.jsxs("span", { className: "min-w-0 flex-1", children: [
                /* @__PURE__ */ u.jsx("span", { className: "block truncate text-[0.76rem] font-extrabold", children: F.name }),
                /* @__PURE__ */ u.jsxs("span", { className: "num block truncate text-[0.6rem] font-bold ink-3", children: [
                  F.mode,
                  " · ",
                  F.host || "local",
                  " ",
                  F.enabled ? "" : "· paused"
                ] })
              ] }),
              F.telemetry && /* @__PURE__ */ u.jsx(Pe, { tone: cc(F.telemetry.sections?.system ?? "unavailable", F.telemetry.reasons?.system), text: la(F.telemetry.sections?.system ?? "unavailable", F.telemetry.reasons?.system) }),
              F.id === h && /* @__PURE__ */ u.jsx(j1, { size: 12, style: { color: "var(--c-live)" } })
            ] }) }, F.id)) })
          ] })
        ] }),
        /* @__PURE__ */ u.jsxs("div", { className: "wp-topbar-status", children: [
          /* @__PURE__ */ u.jsx("span", { className: `h-1.5 w-1.5 rounded-full ${me.status === "open" ? "live-dot" : ""}`, style: { background: `var(--c-${Ae === "live" ? "live" : Ae})` } }),
          /* @__PURE__ */ u.jsx("span", { className: "num text-[0.66rem] font-bold", children: me.status === "open" ? "LIVE" : me.status.toUpperCase() }),
          /* @__PURE__ */ u.jsx("span", { className: "num text-[0.6rem] font-bold ink-3", children: me.status === "open" ? /* @__PURE__ */ u.jsx(zv, { size: 11 }) : /* @__PURE__ */ u.jsx(Cv, { size: 11 }) })
        ] }),
        /* @__PURE__ */ u.jsxs("div", { className: "wp-topbar-controls", children: [
          /* @__PURE__ */ u.jsx("div", { className: "wp-topbar-windows", children: wA.map((F) => /* @__PURE__ */ u.jsx("button", { title: F.seconds <= me.historySeconds ? `full rate (${ge(me.tickSeconds, 1)}s samples)` : `downsampled to ${ge(me.coarseSeconds ?? 15, 0)}s means`, onClick: () => x(F.seconds), className: `neu-btn wp-window-chip px-2 py-1 text-[0.62rem] ${y === F.seconds ? "is-active" : ""}`, style: { color: y === F.seconds ? "var(--c-live)" : "var(--ink-2)" }, children: F.label }, F.seconds)) }),
          /* @__PURE__ */ u.jsx("button", { onClick: Z, title: "reload node registry", className: "neu-btn inline-flex h-8 w-8 items-center justify-center", style: { color: "var(--ink-2)" }, children: /* @__PURE__ */ u.jsx(Xl, { size: 13 }) }),
          /* @__PURE__ */ u.jsxs("button", { onClick: () => {
            N(null), T(!0);
          }, className: "neu-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-[0.68rem]", style: { color: "var(--c-live)" }, children: [
            /* @__PURE__ */ u.jsx(uh, { size: 12 }),
            " Add"
          ] }),
          /* @__PURE__ */ u.jsx("button", { onClick: () => l((F) => F === "dark" ? "light" : "dark"), title: "toggle theme", className: "neu-btn inline-flex h-8 w-8 items-center justify-center", children: r === "dark" ? /* @__PURE__ */ u.jsx(_1, { size: 13, style: { color: "var(--c-warn)" } }) : /* @__PURE__ */ u.jsx(A1, { size: 13, style: { color: "var(--c-live)" } }) })
        ] })
      ] }),
      /* @__PURE__ */ u.jsx("div", { className: "wp-header-tabs", children: /* @__PURE__ */ u.jsx("div", { className: "wp-header-tabs-inner", children: /* @__PURE__ */ u.jsx(Z4, { tabs: xe, active: v, onPick: (F) => g(F) }) }) })
    ] }),
    /* @__PURE__ */ u.jsx("main", { className: "wp-main", children: /* @__PURE__ */ u.jsxs("div", { className: "wp-layout", children: [
      /* @__PURE__ */ u.jsx("nav", { className: "wp-nav", "aria-label": "dashboard sections", children: v1.map((F) => /* @__PURE__ */ u.jsxs(
        "button",
        {
          onClick: () => g(F.id),
          className: `wp-nav-item ${v === F.id ? "is-active" : ""}`,
          "aria-current": v === F.id ? "page" : void 0,
          title: F.label,
          children: [
            F.icon,
            /* @__PURE__ */ u.jsx("span", { children: F.label })
          ]
        },
        F.id
      )) }),
      /* @__PURE__ */ u.jsxs("div", { className: "wp-layout-body", children: [
        /* @__PURE__ */ u.jsxs("div", { className: "wp-stream-rail-wrap", children: [
          /* @__PURE__ */ u.jsxs("p", { className: "wp-stream-rail label flex items-center gap-2", children: [
            /* @__PURE__ */ u.jsx("span", { className: `h-1.5 w-1.5 rounded-full ${me.status === "open" ? "live-dot" : ""}`, style: { background: `var(--c-${Ae === "live" ? "live" : Ae})` } }),
            "websocket /ws/telemetry · ",
            me.status,
            " · tick ",
            ge(me.tickSeconds, 1),
            "s · ",
            me.clients,
            " client",
            me.clients === 1 ? "" : "s"
          ] }),
          /* @__PURE__ */ u.jsxs("span", { className: "num inline-flex items-center gap-1.5 text-[0.68rem] font-bold ink-3", children: [
            me.status === "open" ? /* @__PURE__ */ u.jsx(zv, { size: 12 }) : /* @__PURE__ */ u.jsx(Cv, { size: 12 }),
            "last frame ",
            xi(me.lastTickAt),
            me.resolution === "coarse" ? ` · ${me.windowSeconds / 3600}h at ${ge(me.coarseSeconds ?? 15, 0)}s downsample` : ` · ${me.historySeconds / 60}m at ${ge(me.tickSeconds, 1)}s`
          ] })
        ] }),
        G ? /* @__PURE__ */ u.jsx("div", { className: "wp-bento-wrap", children: /* @__PURE__ */ u.jsxs("div", { className: "wp-bento", children: [
          /* @__PURE__ */ u.jsxs(ms, { id: "overview", active: v === "overview", children: [
            /* @__PURE__ */ u.jsx(NA, { nodes: f, link: me, alertCount: pe }),
            /* @__PURE__ */ u.jsxs("div", { className: "wp-section", children: [
              /* @__PURE__ */ u.jsxs("p", { className: "wp-section-title", children: [
                /* @__PURE__ */ u.jsx(ch, { size: 13 }),
                " Fleet & alerts"
              ] }),
              /* @__PURE__ */ u.jsx(kA, { nodes: f, activeId: h, onPick: m }),
              /* @__PURE__ */ u.jsx(bA, { onPickNode: m })
            ] }),
            /* @__PURE__ */ u.jsxs("div", { className: "wp-section", children: [
              /* @__PURE__ */ u.jsxs("p", { className: "wp-section-title", children: [
                /* @__PURE__ */ u.jsx(gi, { size: 13 }),
                " Compute"
              ] }),
              /* @__PURE__ */ u.jsx(pn, { label: "system", children: /* @__PURE__ */ u.jsx(o1, { nodeId: h }) }),
              /* @__PURE__ */ u.jsx(x1, { node: G, snap: oe })
            ] }),
            /* @__PURE__ */ u.jsxs("div", { className: "wp-section", children: [
              /* @__PURE__ */ u.jsxs("p", { className: "wp-section-title", children: [
                /* @__PURE__ */ u.jsx(jt, { size: 13 }),
                " Thermals & storage"
              ] }),
              /* @__PURE__ */ u.jsx(pn, { label: "thermals", children: /* @__PURE__ */ u.jsx(F4, { nodeId: h }) }),
              /* @__PURE__ */ u.jsx(pn, { label: "zfs", children: /* @__PURE__ */ u.jsx(c1, { nodeId: h }) })
            ] })
          ] }),
          /* @__PURE__ */ u.jsxs(ms, { id: "compute", active: v === "compute", children: [
            /* @__PURE__ */ u.jsxs("div", { className: "wp-section", children: [
              /* @__PURE__ */ u.jsxs("p", { className: "wp-section-title", children: [
                /* @__PURE__ */ u.jsx(gi, { size: 13 }),
                " Compute"
              ] }),
              /* @__PURE__ */ u.jsx(pn, { label: "system", children: /* @__PURE__ */ u.jsx(o1, { nodeId: h }) })
            ] }),
            /* @__PURE__ */ u.jsxs("div", { className: "wp-section", children: [
              /* @__PURE__ */ u.jsxs("p", { className: "wp-section-title", children: [
                /* @__PURE__ */ u.jsx(gi, { size: 13 }),
                " GPUs"
              ] }),
              /* @__PURE__ */ u.jsx(pn, { label: "gpus", children: /* @__PURE__ */ u.jsx(W4, { nodeId: h }) })
            ] }),
            /* @__PURE__ */ u.jsxs("div", { className: "wp-section", children: [
              /* @__PURE__ */ u.jsxs("p", { className: "wp-section-title", children: [
                /* @__PURE__ */ u.jsx(jt, { size: 13 }),
                " Storage"
              ] }),
              /* @__PURE__ */ u.jsx(pn, { label: "zfs", children: /* @__PURE__ */ u.jsx(c1, { nodeId: h }) })
            ] })
          ] }),
          /* @__PURE__ */ u.jsx(ms, { id: "network", active: v === "network", children: /* @__PURE__ */ u.jsxs("div", { className: "wp-section", children: [
            /* @__PURE__ */ u.jsxs("p", { className: "wp-section-title", children: [
              /* @__PURE__ */ u.jsx(Td, { size: 13 }),
              " Network"
            ] }),
            /* @__PURE__ */ u.jsxs(Zt, { span: "wp-span-12", id: "card-network-placeholder", delay: 0.02, children: [
              /* @__PURE__ */ u.jsxs("div", { className: "mb-4 flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u.jsxs("p", { className: "card-title flex items-center gap-2", children: [
                  /* @__PURE__ */ u.jsx(Td, { size: 15 }),
                  " Network & Bridges"
                ] }),
                /* @__PURE__ */ u.jsx(Pe, { tone: "idle", text: "no collector" })
              ] }),
              /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-4", children: [
                /* @__PURE__ */ u.jsx("p", { className: "text-[0.8rem] font-bold ink-2", children: "No network/bridge collector is registered yet. When one is added, interface status, bridge topology, and connectivity probes will appear here." }),
                /* @__PURE__ */ u.jsxs("p", { className: "num mt-2 text-[0.66rem] font-bold ink-3", children: [
                  "The collector currently reports: ",
                  ih.join(" / "),
                  ". A network section would be a seventh key alongside these."
                ] })
              ] })
            ] }),
            /* @__PURE__ */ u.jsx(x1, { node: G, snap: oe })
          ] }) }),
          /* @__PURE__ */ u.jsxs(ms, { id: "containers", active: v === "containers", children: [
            /* @__PURE__ */ u.jsxs("div", { className: "wp-section", children: [
              /* @__PURE__ */ u.jsxs("p", { className: "wp-section-title", children: [
                /* @__PURE__ */ u.jsx(rh, { size: 13 }),
                " Containers"
              ] }),
              /* @__PURE__ */ u.jsx(pn, { label: "incus", children: /* @__PURE__ */ u.jsx(sA, { nodeId: h, nodeMode: G.mode, onRefresh: Z }) })
            ] }),
            /* @__PURE__ */ u.jsxs("div", { className: "wp-section", children: [
              /* @__PURE__ */ u.jsxs("p", { className: "wp-section-title", children: [
                /* @__PURE__ */ u.jsx(jt, { size: 13 }),
                " Services"
              ] }),
              /* @__PURE__ */ u.jsx(pn, { label: "services", children: /* @__PURE__ */ u.jsx(oA, { nodeId: h, onOpenLogs: V }) })
            ] })
          ] }),
          /* @__PURE__ */ u.jsx(ms, { id: "hardware", active: v === "hardware", children: /* @__PURE__ */ u.jsxs("div", { className: "wp-section", children: [
            /* @__PURE__ */ u.jsxs("p", { className: "wp-section-title", children: [
              /* @__PURE__ */ u.jsx(La, { size: 13 }),
              " Hardware / BMC"
            ] }),
            /* @__PURE__ */ u.jsx(pn, { label: "bmc", children: /* @__PURE__ */ u.jsx(eA, { nodeId: h }) })
          ] }) }),
          /* @__PURE__ */ u.jsxs(ms, { id: "nodes", active: v === "nodes", children: [
            i,
            /* @__PURE__ */ u.jsxs("div", { className: "wp-section", children: [
              /* @__PURE__ */ u.jsxs("p", { className: "wp-section-title", children: [
                /* @__PURE__ */ u.jsx(jt, { size: 13 }),
                " Pipeline"
              ] }),
              /* @__PURE__ */ u.jsx(pn, { label: "pipeline", children: /* @__PURE__ */ u.jsx(MA, { nodeId: h, node: G }) })
            ] }),
            /* @__PURE__ */ u.jsxs("div", { className: "wp-section", children: [
              /* @__PURE__ */ u.jsxs("p", { className: "wp-section-title", children: [
                /* @__PURE__ */ u.jsx(Hn, { size: 13 }),
                " Node setup"
              ] }),
              /* @__PURE__ */ u.jsx(pn, { label: "setup", children: /* @__PURE__ */ u.jsx(CA, { nodes: f, activeId: h, onPickNode: m, onEditNode: (F) => {
                N(F), T(!0);
              } }) })
            ] })
          ] })
        ] }) }) : /* @__PURE__ */ u.jsx(Zt, { span: "wp-span-12", children: /* @__PURE__ */ u.jsxs("p", { className: "text-[0.85rem] font-bold ink-2", children: [
          "Loading the node registry… ",
          /* @__PURE__ */ u.jsx("span", { className: "num", children: "if this persists, the FastAPI backend on :8090 is not reachable." })
        ] }) })
      ] })
    ] }) }),
    /* @__PURE__ */ u.jsxs("footer", { className: "wp-footer", children: [
      /* @__PURE__ */ u.jsxs("span", { className: "num", children: [
        f.length,
        " configured nodes · sections ",
        ih.join(" / "),
        " · SQLite registry at backend/data"
      ] }),
      /* @__PURE__ */ u.jsxs("button", { onClick: () => {
        N(G), T(!0);
      }, className: "neu-btn px-3 py-1.5 text-[0.68rem]", style: { color: "var(--ink-2)" }, children: [
        "edit ",
        G?.name ?? "node"
      ] })
    ] }),
    /* @__PURE__ */ u.jsx(mA, { open: w, node: A, onClose: () => T(!1), onSaved: Z }),
    /* @__PURE__ */ u.jsx(fA, { nodeId: h, unit: C, onClose: () => V(null) })
  ] }) });
}
function NA({ nodes: a, link: i, alertCount: r }) {
  const { enabled: l, live: f } = _b(a, i.coverage);
  return /* @__PURE__ */ u.jsxs("div", { className: "wp-kpi-strip wp-span-12", children: [
    /* @__PURE__ */ u.jsxs("div", { className: "wp-kpi", children: [
      /* @__PURE__ */ u.jsxs("p", { className: "wp-kpi-value", children: [
        f,
        /* @__PURE__ */ u.jsxs("span", { className: "ink-3", children: [
          "/",
          l
        ] })
      ] }),
      /* @__PURE__ */ u.jsx("p", { className: "wp-kpi-label", children: "nodes live / enabled" })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "wp-kpi", children: [
      /* @__PURE__ */ u.jsx("p", { className: "wp-kpi-value", style: { color: r > 0 ? "var(--c-crit)" : void 0 }, children: r }),
      /* @__PURE__ */ u.jsx("p", { className: "wp-kpi-label", children: "active alerts" })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "wp-kpi", children: [
      /* @__PURE__ */ u.jsx("p", { className: "wp-kpi-value", style: { color: i.status === "open" ? "var(--c-live)" : "var(--c-warn)" }, children: i.status === "open" ? "LIVE" : i.status.toUpperCase() }),
      /* @__PURE__ */ u.jsx("p", { className: "wp-kpi-label", children: "telemetry link" })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "wp-kpi", children: [
      /* @__PURE__ */ u.jsx("p", { className: "wp-kpi-value", children: xi(i.lastTickAt) }),
      /* @__PURE__ */ u.jsx("p", { className: "wp-kpi-label", children: "last frame" })
    ] })
  ] });
}
function kA({ nodes: a, activeId: i, onPick: r }) {
  const l = Ns(), { enabled: f, live: d } = _b(a, l.coverage);
  return /* @__PURE__ */ u.jsxs(Zt, { span: "wp-span-12", delay: 0.01, children: [
    /* @__PURE__ */ u.jsxs("div", { className: "mb-4 flex items-center justify-between gap-4", children: [
      /* @__PURE__ */ u.jsxs("p", { className: "card-title flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsx(ch, { size: 15 }),
        " Fleet"
      ] }),
      /* @__PURE__ */ u.jsxs("p", { className: "label", children: [
        a.length,
        " nodes · ",
        f,
        " enabled · ",
        d,
        " reporting"
      ] })
    ] }),
    /* @__PURE__ */ u.jsx("div", { className: "wp-col wp-col--2to3 gap-3", children: a.map((h) => /* @__PURE__ */ u.jsx(AA, { node: h, active: h.id === i, onPick: () => r(h.id) }, h.id)) })
  ] });
}
function _b(a, i) {
  const r = a.filter((f) => f.enabled).length;
  if (i) return { enabled: r, live: i.live };
  const l = a.filter((f) => f.enabled && f.telemetry?.live).length;
  return { enabled: r, live: l };
}
function AA({ node: a, active: i, onPick: r }) {
  const l = wn(a.id, "system"), f = wn(a.id, "gpus"), d = wn(a.id, "incus"), h = Ns(), m = re.series(a.id, "memory.percent"), y = re.series(a.id, "cpu.util"), x = Q4(a.id), v = l.status === "ok", g = x.severity === "crit" ? "crit" : x.severity === "warn" ? "warn" : cc(l.status, l.reason);
  return /* @__PURE__ */ u.jsxs("button", { onClick: r, className: `wp-fleet-tile p-4 text-left ${i ? "is-active" : "neu-tile"}`, children: [
    /* @__PURE__ */ u.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ u.jsx("p", { className: "truncate text-[0.9rem] font-extrabold", children: a.name }),
        /* @__PURE__ */ u.jsxs("p", { className: "num mt-0.5 truncate text-[0.64rem] font-bold ink-3", children: [
          a.host || "local",
          " · ",
          a.mode
        ] })
      ] }),
      /* @__PURE__ */ u.jsx(Pe, { tone: g, text: x.alerts.length ? `${x.severity.toUpperCase()} · ${x.alerts.length}` : la(l.status, l.reason), pulse: v })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "mt-3 wp-col wp-col--2 gap-2.5", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ u.jsx("p", { className: "kpi text-[1.05rem]", style: { color: v ? "var(--ink)" : "var(--ink-3)" }, children: v ? `${ge(l.data.cpu_load_percent, 0)}%` : "—" }),
        /* @__PURE__ */ u.jsx("p", { className: "label", children: "cpu" }),
        /* @__PURE__ */ u.jsx("div", { className: "mt-1.5", children: /* @__PURE__ */ u.jsx(qa, { value: l.data?.cpu_load_percent ?? 0, tone: g === "idle" ? "idle" : "live", height: 5 }) })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ u.jsx("p", { className: "kpi text-[1.05rem]", style: { color: v ? "var(--ink)" : "var(--ink-3)" }, children: v ? ge(l.data.memory?.percent, 0) + "%" : "—" }),
        /* @__PURE__ */ u.jsx("p", { className: "label", children: "ram" }),
        /* @__PURE__ */ u.jsx("div", { className: "mt-1.5", children: /* @__PURE__ */ u.jsx(qa, { value: l.data?.memory?.percent ?? 0, tone: v ? "ok" : "idle", height: 5 }) })
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "mt-3 wp-col wp-col--3 gap-2", children: [
      /* @__PURE__ */ u.jsx(bd, { label: "gpu", value: f.status === "ok" ? `${f.data?.count ?? f.data?.gpus?.length ?? 0}` : "—", hint: f.data?.max_temp_c ? `${ge(f.data.max_temp_c, 0)}°` : "" }),
      /* @__PURE__ */ u.jsx(bd, { label: "incus", value: d.status === "ok" ? `${d.data?.summary?.running ?? 0}/${d.data?.summary?.total ?? d.data?.instances?.length ?? 0}` : "—", hint: d.data?.summary?.memory_bytes ? Ha(d.data.summary.memory_bytes, 0) : "" }),
      /* @__PURE__ */ u.jsx(bd, { label: "bmc", value: _A(a), hint: a.telemetry?.reasons?.bmc?.replace(/_/g, " ") ?? "" })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "mt-3 wp-col wp-col--2 gap-2", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "neu-tile p-2 min-w-0", children: [
        /* @__PURE__ */ u.jsxs("span", { className: "label", children: [
          "cpu ",
          y.length,
          " pts"
        ] }),
        /* @__PURE__ */ u.jsx("div", { className: "mt-1 h-[26px]", children: /* @__PURE__ */ u.jsx(y1, { points: y, tone: "live" }) })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "neu-tile p-2 min-w-0", children: [
        /* @__PURE__ */ u.jsxs("span", { className: "label", children: [
          "ram ",
          m.length,
          " pts"
        ] }),
        /* @__PURE__ */ u.jsx("div", { className: "mt-1 h-[26px]", children: /* @__PURE__ */ u.jsx(y1, { points: m, tone: "ok" }) })
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("p", { className: "num mt-2 text-[0.62rem] font-bold ink-3", children: [
      a.telemetry?.history_keys ?? 0,
      " series · frame ",
      h.tickSeconds,
      "s cadence"
    ] })
  ] });
}
function y1({ points: a, tone: i }) {
  const r = O.useRef(null), l = O.useMemo(() => {
    if (a.length < 2) return "";
    const f = a.map((y) => y[1]), d = Math.min(...f), m = Math.max(...f) - d || 1;
    return f.map((y, x) => `${x ? "L" : "M"}${x / (f.length - 1) * 100},${24 - (y - d) / m * 22}`).join(" ");
  }, [a]);
  return /* @__PURE__ */ u.jsx("svg", { ref: r, viewBox: "0 0 100 26", preserveAspectRatio: "none", className: "h-[26px] w-full", children: /* @__PURE__ */ u.jsx("path", { d: l, fill: "none", stroke: `var(--c-${i})`, strokeWidth: "1.6", strokeLinecap: "round", vectorEffect: "non-scaling-stroke" }) });
}
const EA = { not_configured: "n/a", no_data_yet: "no probe", endpoint_unreachable: "down", tool_missing: "no ipmitool" };
function _A(a) {
  const i = a.telemetry?.sections?.bmc;
  if (i === "ok") return "live";
  if (!i) return "—";
  const r = a.telemetry?.reasons?.bmc;
  return r && EA[r] || "n/a";
}
function bd({ label: a, value: i, hint: r }) {
  return /* @__PURE__ */ u.jsxs("div", { className: "neu-tile px-2 py-1.5 min-w-0", children: [
    /* @__PURE__ */ u.jsx("p", { className: "num text-[0.85rem] font-extrabold leading-none", children: i }),
    /* @__PURE__ */ u.jsx("p", { className: "label mt-1", children: a }),
    r && /* @__PURE__ */ u.jsx("p", { className: "num text-[0.58rem] font-bold ink-3", children: r })
  ] });
}
function x1({ node: a, snap: i }) {
  if (!a) return null;
  const r = i?.sections?.system?.data?.hostname ?? i?.agent?.hostname ?? "unknown", l = i?.sections?.system?.source || "—";
  return /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3 wp-span-12", children: [
    /* @__PURE__ */ u.jsx("p", { className: "label", children: "collection path" }),
    /* @__PURE__ */ u.jsx("p", { className: "mt-1 truncate text-[0.85rem] font-extrabold", children: a.mode }),
    /* @__PURE__ */ u.jsxs("p", { className: "num mt-1 text-[0.62rem] font-bold ink-3", children: [
      i?.collected_by ?? "backend in-process",
      " · source ",
      l,
      " · measured on ",
      r
    ] })
  ] });
}
function MA({ nodeId: a, node: i }) {
  const r = ln(a);
  r.version;
  const l = r.snapshot, f = Ns();
  return /* @__PURE__ */ u.jsxs(Zt, { span: "wp-span-12", id: "card-pipeline", delay: 0.04, children: [
    /* @__PURE__ */ u.jsxs("div", { className: "mb-4 flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ u.jsx("p", { className: "card-title", children: "Collector pipeline" }),
      /* @__PURE__ */ u.jsx(Pe, { tone: f.status === "open" ? "live" : "warn", text: `${f.status.toUpperCase()} · ${l ? ge(l.duration_ms, 0) : "—"}ms`, pulse: f.status === "open" })
    ] }),
    /* @__PURE__ */ u.jsx("div", { className: "space-y-2", children: ih.map((d) => {
      const h = l?.sections?.[d], m = cc(h?.status, h?.reason);
      return /* @__PURE__ */ u.jsxs("div", { className: "neu-tile flex items-center gap-3 px-3 py-2.5", children: [
        /* @__PURE__ */ u.jsx("span", { className: "h-1.5 w-1.5 shrink-0 rounded-full", style: { background: `var(--c-${m})` } }),
        /* @__PURE__ */ u.jsx("span", { className: "w-[92px] shrink-0 text-[0.74rem] font-extrabold", children: d }),
        /* @__PURE__ */ u.jsxs("span", { className: "min-w-0 flex-1 truncate text-[0.68rem] font-bold ink-3", children: [
          h?.source || "—",
          " ",
          h?.message ? `· ${h.message}` : ""
        ] }),
        /* @__PURE__ */ u.jsx(Pe, { tone: m, text: h?.status ?? "pending" })
      ] }, d);
    }) }),
    /* @__PURE__ */ u.jsxs("div", { className: "mt-4 wp-col wp-col--2 gap-2.5", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3 min-w-0", children: [
        /* @__PURE__ */ u.jsx("p", { className: "label", children: "series buffered" }),
        /* @__PURE__ */ u.jsx("p", { className: "kpi mt-1 text-[1.25rem] ink-live", children: Object.keys(r.summary ?? {}).length }),
        /* @__PURE__ */ u.jsxs("p", { className: "num mt-1 text-[0.62rem] font-bold ink-3", children: [
          "ring cap ",
          Math.round(f.historySeconds / Math.max(f.tickSeconds, 0.1)),
          " samples/series"
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3 min-w-0", children: [
        /* @__PURE__ */ u.jsx("p", { className: "label", children: "collection path" }),
        /* @__PURE__ */ u.jsx("p", { className: "mt-1 truncate text-[0.85rem] font-extrabold", children: i.mode }),
        /* @__PURE__ */ u.jsxs("p", { className: "num mt-1 text-[0.62rem] font-bold ink-3", children: [
          l?.collected_by ?? "backend in-process",
          " · measured on ",
          l?.sections?.system?.data?.hostname ?? l?.agent?.hostname ?? "unknown"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ u.jsx(rA, { nodeId: a })
  ] });
}
function CA({ nodes: a, activeId: i, onPickNode: r, onEditNode: l }) {
  const f = a.filter((d) => d.enabled && !d.agent_token_set && !d.has_agent_token);
  return /* @__PURE__ */ u.jsxs(Zt, { span: "wp-span-12", id: "card-setup", delay: 0.05, children: [
    /* @__PURE__ */ u.jsxs("div", { className: "mb-4 flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ u.jsxs("p", { className: "card-title flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsx(Hn, { size: 15 }),
        " Node onboarding & tokens"
      ] }),
      /* @__PURE__ */ u.jsx(Pe, { tone: f.length ? "warn" : "ok", text: f.length ? `${f.length} need a token` : "all wired" })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "wp-col wp-col--2 gap-3", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3 min-w-0", children: [
        /* @__PURE__ */ u.jsx("p", { className: "label", children: "how a node gets its numbers" }),
        /* @__PURE__ */ u.jsxs("ul", { className: "mt-2 space-y-1.5 text-[0.72rem] font-bold ink-2", children: [
          /* @__PURE__ */ u.jsxs("li", { children: [
            /* @__PURE__ */ u.jsx("span", { className: "num ink-live", children: "local" }),
            " — the collector runs the shell probes on this host."
          ] }),
          /* @__PURE__ */ u.jsxs("li", { children: [
            /* @__PURE__ */ u.jsx("span", { className: "num ink-live", children: "ssh" }),
            " — the collector runs the same probes over SSH."
          ] }),
          /* @__PURE__ */ u.jsxs("li", { children: [
            /* @__PURE__ */ u.jsx("span", { className: "num ink-live", children: "agent_push" }),
            " — host-agent.py POSTs /api/agent/push every 1.5s, authenticated by a per-node token."
          ] }),
          /* @__PURE__ */ u.jsxs("li", { children: [
            /* @__PURE__ */ u.jsx("span", { className: "num ink-live", children: "agent_poll" }),
            " — host-agent.py GETs /api/agent/poll on its own cadence."
          ] })
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3 min-w-0", children: [
        /* @__PURE__ */ u.jsx("p", { className: "label", children: "the token, and why it is not in a URL" }),
        /* @__PURE__ */ u.jsxs("p", { className: "mt-2 text-[0.72rem] font-bold ink-2", children: [
          "A node token is minted by ",
          /* @__PURE__ */ u.jsx("span", { className: "font-mono", children: "POST /api/nodes/<id>/token" }),
          " and shown ",
          /* @__PURE__ */ u.jsx("span", { className: "num ink-warn", children: " once" }),
          " — it is not stored retrievably. The agent reads it from ",
          /* @__PURE__ */ u.jsx("span", { className: "font-mono", children: "WP_NODE_TOKEN" }),
          " (never as ",
          /* @__PURE__ */ u.jsx("span", { className: "font-mono", children: "--token" }),
          ", which lands in the process argv and the shell history)."
        ] }),
        /* @__PURE__ */ u.jsxs("p", { className: "num mt-2 text-[0.66rem] font-bold ink-3", children: [
          "admin actions are gated by ",
          /* @__PURE__ */ u.jsx("span", { className: "font-mono", children: "X-Admin-Token" }),
          ", kept in sessionStorage for this tab only — set it under “+ Add Node / BMC”."
        ] })
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "mt-5", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "mb-2 flex items-center justify-between gap-3", children: [
        /* @__PURE__ */ u.jsx("span", { className: "label", children: "registry" }),
        /* @__PURE__ */ u.jsxs("button", { onClick: () => {
          const d = a[0];
          d && l(d);
        }, className: "neu-btn px-3 py-1.5 text-[0.68rem]", style: { color: "var(--c-live)" }, children: [
          /* @__PURE__ */ u.jsx(uh, { size: 12 }),
          " Add Node / BMC"
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "wp-col wp-col--2 gap-2", children: [
        a.map((d) => {
          const h = d.enabled && (d.agent_token_set || d.has_agent_token), m = d.enabled && d.mode.startsWith("agent") && !h;
          return /* @__PURE__ */ u.jsxs("button", { onClick: () => r(d.id), className: `neu-tile flex flex-col gap-1.5 p-3 text-left ${d.id === i ? "is-active" : ""}`, style: { borderColor: m ? "var(--c-warn)" : void 0 }, children: [
            /* @__PURE__ */ u.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
              /* @__PURE__ */ u.jsx("span", { className: "min-w-0 truncate text-[0.78rem] font-extrabold", children: d.name }),
              /* @__PURE__ */ u.jsx(Pe, { tone: m ? "warn" : d.enabled ? "ok" : "idle", text: m ? "needs token" : d.enabled ? d.mode : "paused" })
            ] }),
            /* @__PURE__ */ u.jsxs("p", { className: "num truncate text-[0.64rem] font-bold ink-3", children: [
              d.host || "local",
              " · port ",
              d.agent_port ?? 8091,
              d.bmc_host ? ` · bmc ${d.bmc_host}` : ""
            ] }),
            /* @__PURE__ */ u.jsx("div", { className: "mt-1 flex flex-wrap items-center gap-2", children: /* @__PURE__ */ u.jsx("button", { onClick: (y) => {
              y.stopPropagation(), l(d);
            }, className: "neu-btn px-2.5 py-1 text-[0.64rem]", style: { color: "var(--ink-2)" }, children: "edit · rotate token" }) })
          ] }, d.id);
        }),
        !a.length && /* @__PURE__ */ u.jsx("p", { className: "rounded-[14px] p-3 text-[0.78rem] font-bold ink-3 neu-inset", children: "No nodes registered yet — add one under “+ Add Node / BMC”." })
      ] })
    ] })
  ] });
}
const Zh = "workstation-pulse.sidecar.v1";
function Kh(a) {
  const i = a.trim();
  if (!i) return null;
  let r;
  try {
    r = new URL(/^[a-z]+:\/\//i.test(i) ? i : `http://${i}`);
  } catch {
    return null;
  }
  return r.protocol !== "http:" && r.protocol !== "https:" ? null : r.origin;
}
function Qh() {
  try {
    const a = localStorage.getItem(Zh), i = a ? JSON.parse(a) : {};
    return i && typeof i == "object" ? i : {};
  } catch {
    return {};
  }
}
function nc(a) {
  const i = Qh()[a];
  return i ? { origin: i, savedAt: 0 } : null;
}
function Mb(a, i) {
  const r = Kh(i);
  if (!r) return null;
  const l = Qh();
  l[a] = r;
  try {
    localStorage.setItem(Zh, JSON.stringify(l));
  } catch {
  }
  return { origin: r, savedAt: Date.now() };
}
function zA(a) {
  const i = Qh();
  delete i[a];
  try {
    localStorage.setItem(Zh, JSON.stringify(i));
  } catch {
  }
}
const Cb = [8443, 8543, 8090, 9090], OA = /* @__PURE__ */ new Set([8443, 8543]);
function RA(a, i) {
  return OA.has(a) ? ["https"] : i ? ["https"] : ["http"];
}
function zb(a, i, r = [], l = Cb, f = []) {
  const d = a === "https:", h = [...new Set([i, "localhost", ...r].filter(Boolean))], m = [];
  for (const y of f)
    /^https?:\/\//i.test(y) && !m.includes(y) && m.push(y.replace(/\/+$/, ""));
  for (const y of h)
    for (const x of l)
      for (const v of RA(x, d)) {
        const g = `${v}://${y}:${x}`;
        m.includes(g) || m.push(g);
      }
  return m;
}
function Ob() {
  const a = "".trim();
  return a ? Kh(a) : null;
}
function Rb() {
  const a = [Ob(), window.location.origin].filter(Boolean);
  return zb(
    window.location.protocol,
    window.location.hostname,
    [],
    Cb,
    a
  );
}
function b1(a, i) {
  return Ob() ?? zb(a, i)[0] ?? "http://127.0.0.1:8090";
}
function Db(a) {
  const i = Kh(a.targetOrigin);
  if (!i)
    return { allowed: !1, origin: a.targetOrigin, code: "origin", reason: "origin must be an http(s) URL, e.g. http://127.0.0.1:8090" };
  if (!/^https?:$/.test(a.pageProtocol))
    return { allowed: !1, origin: i, code: "page", reason: "this page is not served over http(s), so no collector connection can be opened from it." };
  if (a.pageProtocol === "https:" && i.startsWith("http://"))
    return {
      allowed: !1,
      origin: i,
      code: "mixed-content",
      reason: `mixed content: this page is https but ${i} is http, and the browser blocks http fetch and ws:// from a secure page. Serve the collector over TLS (\`WP_TLS=1 ./run.sh\`, or a reverse proxy) and use its https origin, or open Canvas over http on the same machine.`
    };
  const r = new URL(i).hostname, l = /^(127\.\d+|localhost|\[::1\]|::1|\[::ffff:)/i.test(r);
  return a.pageProtocol === "https:" && i.startsWith("http://") && !l && i !== a.pageOrigin ? {
    allowed: !1,
    origin: i,
    code: "cleartext",
    reason: `${i} is a remote cleartext endpoint. Run the collector on this machine, or reach it over https (reverse proxy / TLS) so the browser can also open the wss telemetry stream.`
  } : { allowed: !0, origin: i };
}
async function w1(a, i) {
  const r = Db({
    pageProtocol: location.protocol,
    pageOrigin: location.origin,
    targetOrigin: a
  });
  if (!r.allowed)
    return {
      state: "rejected",
      cause: r.code === "origin" ? "origin" : "policy",
      origin: r.origin,
      detail: r.reason
    };
  const l = r.origin, f = new AbortController(), d = setTimeout(() => f.abort(), 4e3);
  try {
    const h = await fetch(`${l}/api/health`, { signal: f.signal, mode: "cors" });
    if (!h.ok)
      return {
        state: "unreachable",
        cause: "denied",
        origin: l,
        httpStatus: h.status,
        detail: `GET /api/health responded ${h.status}`
      };
    const m = await h.json().catch(() => ({}));
    return !m || m.status !== "ok" ? {
      state: "unreachable",
      cause: "protocol",
      origin: l,
      httpStatus: h.status,
      detail: "the service answered but is not reporting status ok."
    } : { state: "ready", info: m, origin: l, detail: `${l}`, coverage: DA(m) };
  } catch (h) {
    const m = h?.name === "AbortError", y = /^(127(\.\d+){3}|localhost|\[::1\])$/.test(
      new URL(l).hostname
    ), x = m ? `${l}/api/health timed out after 4s — the service accepted no response in time.` : `the browser could not open a connection to ${l}.`;
    return {
      state: "unreachable",
      // fetch() reports every transport failure as a bare TypeError, so a
      // rejected TLS handshake cannot be separated from a refused socket from
      // here; the UI says what was measured and lists both readings.
      cause: m ? "timeout" : "unreachable",
      origin: l,
      tlsHint: !m && l.startsWith("https:") ? "tls" : void 0,
      detail: y ? `${x} 127.0.0.1 in this page means *this browser's* machine, which is not the machine running the collector: start it on the host that serves the dashboard with ./run.sh, or point the origin at that host's address (https, or http on the same machine).` : `${x} start it with ./run.sh (or uvicorn app.main:app --port 8090) and make sure the page is allowed to reach it (https canvas pages cannot load http collectors).`
    };
  } finally {
    clearTimeout(d);
  }
}
function DA(a) {
  const i = a.coverage;
  if (i)
    return {
      configured: i.configured ?? 0,
      enabled: i.enabled ?? 0,
      live: i.live ?? 0,
      silentNodes: i.silent_nodes ?? []
    };
}
let zl = null;
const VA = /* @__PURE__ */ new Set();
function Vb() {
  return globalThis;
}
function sh(a) {
  zl = { origin: a, token: (zl?.token ?? 0) + 1 }, Vb().__WP_TRANSPORT__ = zl;
  for (const i of VA) i(zl.token);
}
function UA() {
  zl = null, delete Vb().__WP_TRANSPORT__;
}
function LA(a, i, r) {
  const l = /* @__PURE__ */ new Set();
  if ((r === "mixed-content" || r === "cleartext") && l.add("mixed"), uc(i) && l.add("loopback"), a)
    for (const f of BA(a)) l.add(f);
  else
    l.add("start");
  return l;
}
function BA(a) {
  switch (a.cause ?? Ub(a)) {
    case "policy":
      return ["mixed", "bridge"];
    case "denied":
      return ["guard"];
    case "protocol":
      return ["start", "why"];
    case "origin":
      return ["scan"];
    case "tls":
      return ["bridge"];
    case "timeout":
      return ["start"];
    default:
      return uc(a.origin ?? "") ? ["loopback", "start", "agent"] : a.origin?.startsWith("https:") ? (
        // An https origin that gives no answer is either nothing listening or a
        // certificate this browser will not accept; both need checking, so both
        // entries are pointed at without claiming which one it was.
        ["bridge", "cert", "start"]
      ) : ["start", "bridge"];
  }
}
function HA(a) {
  if (!a) return { label: "not probed", tone: "idle" };
  switch (a.state) {
    case "ready":
      return { label: "reachable", tone: "live" };
    case "probing":
      return { label: "probing", tone: "live" };
    case "rejected":
      return { label: "blocked", tone: "warn" };
    case "unreachable":
      return a.cause === "denied" ? { label: `refused ${a.httpStatus ?? ""}`.trim(), tone: "crit" } : a.cause === "timeout" ? { label: "no answer", tone: "crit" } : a.cause === "tls" ? { label: "tls rejected", tone: "crit" } : a.cause === "protocol" ? { label: "not a collector", tone: "warn" } : { label: "no answer", tone: "crit" };
    default:
      return { label: "unknown", tone: "idle" };
  }
}
function qA(a) {
  switch (a) {
    case "ready":
      return "answered";
    case "rejected":
      return "blocked";
    case "probing":
      return "probing…";
    case "unknown":
      return "unknown";
    default:
      return "no answer";
  }
}
function YA(a) {
  const i = a.origin ?? "";
  if (a.state === "ready") {
    const r = a.info?.nodes?.length ?? 0;
    return {
      headline: `${i} answered GET /api/health with status ok.`,
      notes: r ? [] : ["No nodes are registered on this collector yet — the dashboard will open, but it has nothing to draw."]
    };
  }
  if (a.state === "probing")
    return { headline: `GET ${i}/api/health has not answered yet.`, notes: [] };
  switch (a.cause ?? Ub(a)) {
    case "policy":
      return {
        headline: `The browser refused to open ${i} — no request left this page.`,
        notes: [
          "An https page can only reach an https origin: mixed-content blocking stops the fetch and the wss telemetry stream together, so the collector never sees the attempt."
        ],
        action: "Use the collector's https origin (the TLS bridge), or open Canvas over http on the machine that serves the collector."
      };
    case "denied": {
      const r = a.httpStatus ?? 0, l = [`The collector answered HTTP ${r} on ${i}/api/health.`];
      return r === 401 || r === 403 ? (l.push(
        "Something in front of that origin is demanding a credential before it will answer. /api/health itself is not an admin-guarded route, so this is the TLS bridge or another proxy refusing the request — not the collector asking for the admin token."
      ), l.push(
        "The App keeps no credential of its own. The collector admin token, when a guarded route needs one, is pasted once per tab in the dashboard (Add Node / BMC) and travels only as an X-Admin-Token header — never in a URL."
      ), {
        headline: `${i} is reachable, but ${r === 401 ? "it asked for a credential" : "it refused the request"}.`,
        notes: l,
        action: "Check what is terminating TLS on that port; a bridge that requires client auth has to be configured, not worked around here."
      }) : r === 503 ? (l.push(
        "A 503 here means the collector is bound to a network interface without WP_ADMIN_TOKEN set, so it refuses rather than leaving configuration open. That is a server-side setting; no token will satisfy it."
      ), { headline: `${i} is reachable but has its admin guard misconfigured.`, notes: l, action: "Set WP_ADMIN_TOKEN on the collector, or bind it to 127.0.0.1 and front it with the TLS proxy." }) : { headline: `${i} answered, but not with a usable health response.`, notes: l, action: "Check the collector log for what served that status." };
    }
    case "tls":
      return {
        headline: `${i || "that origin"} rejected the TLS handshake.`,
        notes: [
          "Something is listening on that port — the TCP connection opened — but the browser rejected the certificate.",
          "The local CA that signs the proxy certificate has to be trusted by this browser (caddy trust), and a LAN IP address only verifies if the proxy was installed with that address in WP_LAN_IP so the certificate carries it."
        ],
        action: "Re-run the proxy install with the address you are pasting, then trust its CA in this browser."
      };
    case "timeout":
      return {
        headline: `${i} accepted the connection but never answered within 4s.`,
        notes: ["The port is open; the service behind it is wedged or too slow to reply inside the probe budget."],
        action: "Check the collector process — a stuck tick or an overloaded host shows up here first."
      };
    case "protocol":
      return {
        headline: `${i} answered, but not as a healthy collector.`,
        notes: ["The endpoint exists and replied; the body was not a healthy collector status document."],
        action: "Open the collector's own /api/health to see what it is reporting."
      };
    case "origin":
      return {
        headline: i ? `“${i}” is not a usable origin.` : "That is not a usable origin.",
        notes: ["An origin is scheme + host + port, e.g. https://my-workstation:8443. host:port alone is accepted and completed for you."]
      };
    default:
      return {
        headline: `Nothing answered at ${i} — the browser could not open a connection.`,
        notes: [
          ...uc(i) ? [
            "127.0.0.1 in this page means *this browser's* machine, which is not the machine running the collector, so a failure here says nothing about that host."
          ] : [],
          ...a.tlsHint ? [
            "The browser reports every transport failure the same way, so this is either nothing listening on that port or a TLS it would not accept — an untrusted local CA, or a certificate without the IP name you pasted. Retest after trusting the bridge's CA; the two look different in devtools."
          ] : []
        ],
        action: "Start the collector on the machine that serves the dashboard, or point the origin at that machine's address."
      };
  }
}
function Ub(a) {
  const i = a.detail ?? "";
  if (/timed out/i.test(i)) return "timeout";
  if (/mixed content|remote cleartext|not served over http/i.test(i)) return "policy";
  if (/responded \d{3}|status ok/i.test(i)) return a.state === "ready" ? void 0 : "denied";
}
function uc(a) {
  try {
    return /^(127(\.\d+){3}|localhost|\[::1\]|::1)$/.test(new URL(/^https?:/.test(a) ? a : `http://${a}`).hostname);
  } catch {
    return !1;
  }
}
function GA(a) {
  return a ? new Date(a).toLocaleTimeString([], { hour12: !1, hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "—";
}
const S1 = "wp-app-theme";
function XA(a) {
  return pA({
    apply: (i) => {
      a.dataset.theme = i;
      try {
        localStorage.setItem(S1, i);
      } catch {
      }
    },
    read: () => {
      try {
        const i = localStorage.getItem(S1);
        return i === "light" || i === "dark" ? i : null;
      } catch {
        return null;
      }
    }
  }), $h();
}
const Lb = 3, $A = [2e3, 5e3, 1e4];
function ZA({ host: a, route: i, navigate: r }) {
  const l = a.backend.id, [f, d] = O.useState(() => {
    const g = nc(l);
    return g ? { kind: "probing", origin: g.origin, attempt: { at: Date.now(), via: "saved origin", origin: g.origin } } : { kind: "unknown" };
  }), [h, m] = O.useState(0), y = O.useRef(!0);
  O.useEffect(() => (y.current = !0, () => {
    y.current = !1;
  }), []);
  const x = O.useCallback(
    async (g, w = "typed origin", T) => {
      const A = { at: Date.now(), via: w, origin: g, retry: T };
      d({ kind: "probing", origin: g, attempt: A });
      const N = await w1(g);
      y.current && (N.state === "ready" ? (sh(g), d({ kind: "ready", binding: { origin: g, savedAt: Date.now() }, probe: N, attempt: A })) : d({ kind: "failed", origin: g, probe: N, attempt: A }));
    },
    []
  ), v = O.useCallback(async () => {
    const g = Rb(), w = { at: Date.now(), via: "port scan", origin: g[0] };
    d({ kind: "probing", origin: g[0], attempt: w });
    const T = await Promise.all(g.map(async (C) => ({ origin: C, probe: await w1(C) })));
    if (!y.current) return;
    const A = T.map((C) => ({ origin: C.origin, state: C.probe.state })), N = T.find((C) => C.probe.state === "ready");
    if (N)
      sh(N.origin), d({ kind: "ready", binding: { origin: N.origin, savedAt: Date.now() }, probe: N.probe, attempt: { ...w, origin: N.origin, scan: A } });
    else {
      const C = T[0];
      d({
        kind: "failed",
        origin: g[0],
        probe: C?.probe ?? { state: "unreachable", cause: "unreachable", detail: "no collector answered" },
        attempt: { ...w, scan: A }
      });
    }
  }, []);
  return O.useEffect(() => {
    const g = nc(l);
    if (!g) {
      v();
      return;
    }
    x(g.origin, "saved origin");
  }, [l, x, v]), O.useEffect(() => {
    if (f.kind !== "failed" || f.attempt.via !== "saved origin" || h >= Lb) return;
    const g = f.origin, w = setTimeout(() => {
      const T = h + 1;
      m(T), x(g, "saved origin", T);
    }, $A[h]);
    return () => clearTimeout(w);
  }, [f, h, x]), f.kind === "ready" ? /* @__PURE__ */ u.jsx(
    KA,
    {
      host: a,
      route: i,
      navigate: r,
      binding: f.binding,
      probe: f.probe,
      onRecheck: () => {
        x(f.binding.origin);
      },
      onDisconnect: () => {
        zA(l), d({ kind: "unknown" });
      }
    }
  ) : /* @__PURE__ */ u.jsx(
    JA,
    {
      host: a,
      connection: f,
      onProbe: (g) => {
        m(0), x(g, "typed origin");
      },
      onScan: () => {
        m(0), v();
      },
      onSave: (g) => {
        m(0);
        const w = Mb(l, g);
        w && x(w.origin, "typed origin");
      }
    }
  );
}
function KA({
  host: a,
  route: i,
  navigate: r,
  binding: l,
  probe: f,
  onRecheck: d,
  onDisconnect: h
}) {
  const [m, y] = O.useState([]), [x, v] = O.useState(!1);
  O.useEffect(() => (nc(a.backend.id) || Mb(a.backend.id, l.origin), sh(l.origin), () => re.stopStalenessTimer()), [l.origin, a.backend.id]), O.useEffect(() => {
    let H = !1;
    return v(!1), vn("/api/nodes").then((Z) => {
      H || (y(Z.nodes), v(!0));
    }).catch(() => {
      H || (y([]), v(!0));
    }), () => {
      H = !0;
    };
  }, [l.origin]);
  const g = Ns(), w = g.status === "open" ? "live" : g.status === "reconnecting" ? "warn" : "idle", T = g.status !== "open" ? `stream ${g.status}` : g.lastTickAt ? `streaming · ${xi(g.lastTickAt)}` : "stream open · no frame yet", A = g.coverage ?? (f.info?.coverage ? {
    enabled: f.info.coverage.enabled ?? 0,
    live: f.info.coverage.live ?? 0
  } : null), N = m.filter(
    (H) => H.enabled && !H.agent_token_set && !H.has_agent_token
  ), C = `/extensions/${a.extension.name}${PA()}`, V = i.split("/").filter(Boolean), q = V.length === 0 || m.some((H) => H.id === V[0]) || m.length === 0, U = N.length > 0 ? /* @__PURE__ */ u.jsx("div", { className: "px-5 pt-4", children: /* @__PURE__ */ u.jsxs("div", { className: "wp-empty-note flex flex-col gap-2", children: [
    /* @__PURE__ */ u.jsxs("p", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ u.jsx(Hn, { size: 13, className: "inline" }),
      N.length,
      " enabled node",
      N.length === 1 ? "" : "s",
      " have no agent token, so the collector refuses them with ",
      /* @__PURE__ */ u.jsx("span", { className: "num", children: "403" }),
      " and the fleet shows",
      /* @__PURE__ */ u.jsx("span", { className: "num", children: "UNAUTHORIZED" }),
      "."
    ] }),
    /* @__PURE__ */ u.jsx("ul", { className: "ml-3 space-y-1", children: N.map((H) => /* @__PURE__ */ u.jsxs("li", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ u.jsx(
        "button",
        {
          onClick: () => r(`${C}/${H.id}`),
          className: "underline num font-extrabold",
          style: { color: "var(--c-warn)" },
          children: H.name
        }
      ),
      /* @__PURE__ */ u.jsxs("span", { className: "num text-[0.64rem] font-bold ink-3", children: [
        H.host || "local",
        " · ",
        H.mode
      ] })
    ] }, H.id)) }),
    /* @__PURE__ */ u.jsxs("p", { className: "ml-3", children: [
      "Open a node, then ",
      /* @__PURE__ */ u.jsx("span", { className: "font-extrabold", children: "Rotate token" }),
      " under",
      /* @__PURE__ */ u.jsx("span", { className: "font-extrabold", children: "+ Add Node / BMC" }),
      ", and set",
      /* @__PURE__ */ u.jsx("span", { className: "font-mono", children: "WP_NODE_TOKEN" }),
      " on that host's agent (never as",
      /* @__PURE__ */ u.jsx("span", { className: "font-mono", children: "--token" }),
      ")."
    ] })
  ] }) }) : null;
  return /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
    /* @__PURE__ */ u.jsxs("div", { className: "wp-ribbon", children: [
      /* @__PURE__ */ u.jsxs(
        "span",
        {
          className: "inline-flex items-center gap-2 text-[0.68rem] font-extrabold uppercase tracking-[0.14em]",
          style: { color: "var(--c-live)" },
          children: [
            /* @__PURE__ */ u.jsx(Sd, { size: 13 }),
            " collector service"
          ]
        }
      ),
      /* @__PURE__ */ u.jsx("span", { className: "num text-[0.72rem] font-bold", style: { color: "var(--ink-2)" }, children: l.origin }),
      /* @__PURE__ */ u.jsx(
        Pe,
        {
          tone: f.state === "ready" ? "live" : "warn",
          text: `${m.length || f.info?.nodes?.length || 0} nodes`
        }
      ),
      /* @__PURE__ */ u.jsx(
        Pe,
        {
          tone: w,
          text: T,
          pulse: g.status === "open"
        }
      ),
      A && /* @__PURE__ */ u.jsx(
        Pe,
        {
          tone: A.live ? "ok" : "warn",
          text: `${A.live}/${A.enabled} reporting`
        }
      ),
      /* @__PURE__ */ u.jsxs("span", { className: "num text-[0.68rem] font-bold", style: { color: "var(--ink-3)" }, children: [
        "tick ",
        ge(g.tickSeconds ?? f.info?.tick_seconds ?? 1.5, 2),
        "s · ring",
        " ",
        Math.round((g.historySeconds ?? f.info?.history_seconds ?? 1800) / 60),
        "m"
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "ml-auto flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsxs("button", { onClick: d, className: "neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem]", style: { color: "var(--c-live)" }, children: [
          /* @__PURE__ */ u.jsx(Xl, { size: 12 }),
          " recheck"
        ] }),
        /* @__PURE__ */ u.jsxs("button", { onClick: () => r(C), className: "neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem]", style: { color: "var(--ink-2)" }, children: [
          /* @__PURE__ */ u.jsx(La, { size: 12 }),
          " fleet"
        ] }),
        /* @__PURE__ */ u.jsxs("button", { onClick: h, className: "neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem]", style: { color: "var(--c-crit)" }, children: [
          /* @__PURE__ */ u.jsx(M1, { size: 12 }),
          " forget"
        ] })
      ] })
    ] }),
    x && m.length === 0 && /* @__PURE__ */ u.jsx("div", { className: "px-5 pt-4", children: /* @__PURE__ */ u.jsxs("p", { className: "wp-empty-note", children: [
      /* @__PURE__ */ u.jsx(E1, { size: 13, className: "inline" }),
      " the collector at",
      " ",
      /* @__PURE__ */ u.jsx("span", { className: "num", children: l.origin }),
      " is answering, but no node is registered on it yet — there is nothing to stream. Register one under “+ Add Node / BMC”, or point a host agent at it."
    ] }) }),
    !q && /* @__PURE__ */ u.jsx("div", { className: "px-5 pt-4", children: /* @__PURE__ */ u.jsxs("p", { className: "wp-probe-error", children: [
      /* @__PURE__ */ u.jsx(Hn, { size: 13, className: "inline" }),
      " unknown route",
      " ",
      /* @__PURE__ */ u.jsxs("span", { className: "num", children: [
        "/",
        i
      ] }),
      " — no node with that id.",
      " ",
      /* @__PURE__ */ u.jsx("button", { onClick: () => r(C), className: "underline", children: "back to the fleet" })
    ] }) }),
    /* @__PURE__ */ u.jsx(jA, { focusNodeId: i.split("/")[0] || null, onboarding: U })
  ] });
}
const QA = "/pulse";
function PA(a) {
  return QA;
}
function JA({ host: a, connection: i, onProbe: r, onScan: l, onSave: f }) {
  const d = nc(a.backend.id), h = i.kind === "probing" || i.kind === "failed" ? i.origin : d?.origin ?? b1(window.location.protocol, window.location.hostname), [m, y] = O.useState(h), [x, v] = O.useState(() => $h()), g = b1(window.location.protocol, window.location.hostname), w = i.kind === "probing", T = i.kind === "failed" || i.kind === "ready" ? i.probe : null, A = i.kind === "unknown" ? null : i.attempt, N = i.kind === "ready" ? i.binding.origin : i.kind === "probing" || i.kind === "failed" ? i.origin : null, C = HA(T), V = Db({
    pageProtocol: window.location.protocol,
    pageOrigin: window.location.origin,
    targetOrigin: m
  }), q = T ? YA(T) : null, U = LA(T, m, V.code), H = Rb();
  return /* @__PURE__ */ u.jsxs("div", { className: "wp-connect", children: [
    /* @__PURE__ */ u.jsxs("header", { className: "wp-connect-head", children: [
      /* @__PURE__ */ u.jsx(
        "span",
        {
          className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-tile neu-tile",
          style: { color: "var(--c-live)" },
          children: /* @__PURE__ */ u.jsx(jt, { size: 18 })
        }
      ),
      /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ u.jsx("h2", { className: "wp-connect-title", children: "Connect Workstation Pulse" }),
        /* @__PURE__ */ u.jsx("p", { className: "mt-1 text-[0.74rem] font-bold", style: { color: "var(--ink-2)" }, children: "Name the collector service. Every number on the dashboard streams from it — nothing is drawn, and nothing is invented, until one answers." })
      ] }),
      /* @__PURE__ */ u.jsx(
        "button",
        {
          onClick: () => {
            const Z = x === "dark" ? "light" : "dark";
            v(Z), Eb(Z);
          },
          title: "toggle theme",
          "aria-label": `switch to the ${x === "dark" ? "light" : "dark"} theme`,
          className: "neu-btn wp-theme-toggle inline-flex h-9 w-9 shrink-0 items-center justify-center",
          children: x === "dark" ? /* @__PURE__ */ u.jsx(_1, { size: 14, style: { color: "var(--c-warn)" } }) : /* @__PURE__ */ u.jsx(A1, { size: 14, style: { color: "var(--c-live)" } })
        }
      )
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "wp-connect-grid", children: [
      /* @__PURE__ */ u.jsxs("section", { className: "neu wp-connect-card", "aria-labelledby": "wp-setup-title", children: [
        /* @__PURE__ */ u.jsx(wd, { id: "wp-setup-title", step: "01", icon: /* @__PURE__ */ u.jsx(Sd, { size: 13 }), title: "Connection setup" }),
        /* @__PURE__ */ u.jsx("label", { className: "label mt-4 block", htmlFor: "wp-origin", children: "collector origin" }),
        /* @__PURE__ */ u.jsx(
          "input",
          {
            id: "wp-origin",
            className: "neu-field num mt-1.5 text-[0.85rem]",
            value: m,
            onChange: (Z) => y(Z.target.value),
            onKeyDown: (Z) => {
              Z.key === "Enter" && f(m);
            },
            placeholder: g,
            spellCheck: !1,
            autoComplete: "off",
            autoCapitalize: "none",
            inputMode: "url",
            "aria-invalid": !V.allowed,
            "aria-describedby": "wp-origin-hint"
          }
        ),
        /* @__PURE__ */ u.jsx(
          "p",
          {
            className: "mt-1.5 text-[0.7rem] font-bold",
            id: "wp-origin-hint",
            style: { color: V.allowed ? "var(--ink-3)" : "var(--c-warn)" },
            children: FA(V, m)
          }
        ),
        /* @__PURE__ */ u.jsxs("div", { className: "wp-actions", children: [
          /* @__PURE__ */ u.jsxs(
            "button",
            {
              onClick: () => f(m),
              disabled: w || !V.allowed,
              title: V.allowed ? "save this origin and connect" : V.reason ?? "origin not usable from this page",
              className: "neu-btn inline-flex items-center gap-2 px-4 py-2.5 text-[0.75rem]",
              style: { color: "var(--c-live)" },
              children: [
                /* @__PURE__ */ u.jsx(Sd, { size: 13 }),
                " connect"
              ]
            }
          ),
          /* @__PURE__ */ u.jsxs(
            "button",
            {
              onClick: () => r(m),
              disabled: w || !V.allowed,
              title: V.allowed ? "probe this origin without saving it" : V.reason ?? "origin not usable from this page",
              className: "neu-btn inline-flex items-center gap-2 px-4 py-2.5 text-[0.75rem]",
              style: { color: "var(--ink-2)" },
              children: [
                /* @__PURE__ */ u.jsx(Xl, { size: 13, className: w ? "spin-slow" : void 0 }),
                " test"
              ]
            }
          ),
          /* @__PURE__ */ u.jsxs(
            "button",
            {
              onClick: l,
              disabled: w,
              className: "neu-btn inline-flex items-center gap-2 px-4 py-2.5 text-[0.75rem]",
              style: { color: "var(--ink-2)" },
              title: `probe ${H.length} likely origins instead of typing one`,
              children: [
                /* @__PURE__ */ u.jsx(BT, { size: 13 }),
                " scan"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ u.jsx("p", { className: "mt-3 text-[0.66rem] font-bold", style: { color: "var(--ink-3)" }, children: d ? /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
          "saved for this backend (",
          /* @__PURE__ */ u.jsx("span", { className: "num", children: a.backend.kind }),
          ") in this browser only.",
          " ",
          /* @__PURE__ */ u.jsx("button", { onClick: () => y(d.origin), className: "underline", children: "reuse saved origin" })
        ] }) : /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
          "the App stores no credential — only the origin, per backend id (",
          /* @__PURE__ */ u.jsx("span", { className: "num", children: a.backend.kind }),
          "), in this browser."
        ] }) })
      ] }),
      /* @__PURE__ */ u.jsxs("section", { className: "neu wp-connect-card", "aria-labelledby": "wp-status-title", children: [
        /* @__PURE__ */ u.jsx(
          wd,
          {
            id: "wp-status-title",
            step: "02",
            icon: /* @__PURE__ */ u.jsx(E1, { size: 13 }),
            title: "Connection status",
            right: /* @__PURE__ */ u.jsx(Pe, { tone: C.tone, text: C.label, pulse: w })
          }
        ),
        /* @__PURE__ */ u.jsxs("dl", { className: "wp-status-list", children: [
          /* @__PURE__ */ u.jsx(_l, { label: "tried", children: N ? /* @__PURE__ */ u.jsx("span", { className: "num break-all", children: N }) : /* @__PURE__ */ u.jsx("span", { className: "ink-3", children: "nothing yet" }) }),
          /* @__PURE__ */ u.jsx(_l, { label: "how", children: A ? /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
            A.via,
            A.retry ? ` · automatic retry ${A.retry}/${Lb}` : "",
            A.scan ? /* @__PURE__ */ u.jsxs("span", { className: "ink-3", children: [
              " · ",
              A.scan.length,
              " origins probed"
            ] }) : null
          ] }) : /* @__PURE__ */ u.jsx("span", { className: "ink-3", children: "—" }) }),
          /* @__PURE__ */ u.jsx(_l, { label: "when", children: A ? /* @__PURE__ */ u.jsxs("span", { className: "num", children: [
            GA(A.at),
            w ? "" : ` · ${xi(A.at / 1e3)}`
          ] }) : /* @__PURE__ */ u.jsx("span", { className: "ink-3", children: "—" }) }),
          /* @__PURE__ */ u.jsx(_l, { label: "measured", children: i.kind === "unknown" ? /* @__PURE__ */ u.jsx("span", { className: "ink-3", children: "no probe has run since this page opened" }) : w ? /* @__PURE__ */ u.jsx("span", { style: { color: "var(--c-live)" }, children: "GET /api/health …" }) : /* @__PURE__ */ u.jsx("span", { style: { color: an[C.tone] }, children: q?.headline }) }),
          T?.httpStatus !== void 0 && /* @__PURE__ */ u.jsx(_l, { label: "http", children: /* @__PURE__ */ u.jsx("span", { className: "num", children: T.httpStatus }) })
        ] }),
        q && T?.state === "ready" && q.notes.length > 0 && /* @__PURE__ */ u.jsx("ul", { className: "wp-status-notes", children: q.notes.map((Z, G) => /* @__PURE__ */ u.jsx("li", { children: Z }, G)) }),
        A?.scan && /* @__PURE__ */ u.jsxs("details", { className: "wp-details", children: [
          /* @__PURE__ */ u.jsxs("summary", { children: [
            /* @__PURE__ */ u.jsx(oh, { size: 12 }),
            /* @__PURE__ */ u.jsx("span", { children: "what the scan measured" })
          ] }),
          /* @__PURE__ */ u.jsx("ul", { className: "wp-scan-list", children: A.scan.map((Z) => /* @__PURE__ */ u.jsxs("li", { children: [
            /* @__PURE__ */ u.jsx("span", { className: "num truncate", children: Z.origin }),
            /* @__PURE__ */ u.jsx("span", { className: Z.state === "ready" ? "ink-ok" : Z.state === "rejected" ? "ink-warn" : "ink-3", children: qA(Z.state) })
          ] }, Z.origin)) })
        ] }),
        q?.action && /* @__PURE__ */ u.jsxs("p", { className: "wp-next-step", children: [
          /* @__PURE__ */ u.jsx("span", { className: "label", children: "next step" }),
          /* @__PURE__ */ u.jsx("span", { children: q.action })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "neu-tile wp-connect-help", "aria-labelledby": "wp-help-title", children: [
      /* @__PURE__ */ u.jsx(wd, { id: "wp-help-title", step: "03", icon: /* @__PURE__ */ u.jsx(sT, { size: 13 }), title: "Troubleshooting" }),
      /* @__PURE__ */ u.jsxs("div", { className: "wp-help-grid", children: [
        q && T?.state !== "ready" && /* @__PURE__ */ u.jsx(
          Vn,
          {
            id: "failure",
            icon: /* @__PURE__ */ u.jsx(Hn, { size: 12 }),
            title: WA(T),
            open: U.has("mixed") || U.has("loopback") || U.has("bridge"),
            children: q.notes.map((Z, G) => /* @__PURE__ */ u.jsx("p", { className: "mt-1.5", children: Z }, G))
          },
          `${T?.cause ?? ""}:${T?.httpStatus ?? ""}`
        ),
        /* @__PURE__ */ u.jsx(Vn, { id: "loopback", icon: /* @__PURE__ */ u.jsx(La, { size: 12 }), title: "127.0.0.1 is the browser's machine", relevant: U.has("loopback"), children: /* @__PURE__ */ u.jsxs("p", { children: [
          "A failed loopback probe says nothing about the collector host: in this page",
          " ",
          /* @__PURE__ */ u.jsx("span", { className: "num", children: "127.0.0.1" }),
          " is the machine rendering Canvas. Run the collector where the browser is, or enter that host's own address."
        ] }) }),
        /* @__PURE__ */ u.jsx(
          Vn,
          {
            id: "mixed",
            icon: /* @__PURE__ */ u.jsx(Hn, { size: 12 }),
            title: "https page cannot reach an http collector",
            relevant: U.has("mixed"),
            children: /* @__PURE__ */ u.jsxs("p", { children: [
              "From an ",
              /* @__PURE__ */ u.jsx("span", { className: "num", children: "https" }),
              " page the browser blocks ",
              /* @__PURE__ */ u.jsx("span", { className: "num", children: "http://" }),
              " ",
              "fetches and ",
              /* @__PURE__ */ u.jsx("span", { className: "num", children: "ws://" }),
              " sockets outright, so a cleartext collector can never stream here. Serve it over TLS (",
              /* @__PURE__ */ u.jsx("span", { className: "num", children: "WP_TLS=1 ./run.sh" }),
              ") or reach it through the TLS bridge, and enter that https origin."
            ] })
          }
        ),
        /* @__PURE__ */ u.jsxs(
          Vn,
          {
            id: "bridge",
            icon: /* @__PURE__ */ u.jsx(If, { size: 12 }),
            title: "Reaching a collector across the LAN (https / wss)",
            relevant: U.has("bridge"),
            children: [
              /* @__PURE__ */ u.jsxs("p", { children: [
                "Enter the bridge origin — ",
                /* @__PURE__ */ u.jsx("span", { className: "num", children: "https://<lan-ip>:<port>" }),
                " or its DNS name. The App derives the websocket scheme from it, so ",
                /* @__PURE__ */ u.jsx("span", { className: "num", children: "wss://" }),
                " carries telemetry on the same origin as REST; no address is baked into the App."
              ] }),
              /* @__PURE__ */ u.jsx("p", { className: "mt-1.5", children: "The certificate still has to verify: trust the bridge's local CA in this browser, and an IP literal only matches if the bridge was installed knowing that address — otherwise the handshake has no name to select. A rejected handshake and a closed socket look identical to the browser, so retest after trusting the CA." })
            ]
          }
        ),
        /* @__PURE__ */ u.jsxs(Vn, { id: "cert", icon: /* @__PURE__ */ u.jsx(If, { size: 12 }), title: "This browser does not trust the bridge CA", relevant: U.has("cert"), children: [
          /* @__PURE__ */ u.jsx("p", { children: "A local TLS front end signs with its own CA, so the name can be correct and the browser still refuses. Nothing in the App can fix that, and it will not try: no verification bypass, no cleartext fallback. Import the CA into this browser and retest." }),
          /* @__PURE__ */ u.jsx("pre", { className: "num", children: `# where the root lives (rootless install, on the collector host)
~/.local/share/workstation-pulse/ca/workstation-pulse-ca.crt

# Debian/Ubuntu system store (Chrome on Linux reads it)
sudo cp workstation-pulse-ca.crt /usr/local/share/ca-certificates/ && sudo update-ca-certificates

# or per-user for Firefox: Settings > Privacy > Certificates > Authorities > Import` }),
          /* @__PURE__ */ u.jsx("p", { className: "mt-1.5", children: "A hostname the certificate does not name is a different fault: the front end must be installed knowing the exact address you type. Tailscale Serve (or any real CA) avoids the import entirely." })
        ] }),
        /* @__PURE__ */ u.jsx(Vn, { id: "guard", icon: /* @__PURE__ */ u.jsx(If, { size: 12 }), title: "401 / 403 / 503 from the collector", relevant: U.has("guard"), children: /* @__PURE__ */ u.jsxs("p", { children: [
          "Reading the dashboard does not need a credential. If a route refuses, the admin token is pasted once per tab in the dashboard under “+ Add Node / BMC” and travels only as an",
          " ",
          /* @__PURE__ */ u.jsx("span", { className: "num", children: "X-Admin-Token" }),
          " header — never in a URL, and never on this screen. A 503 means the collector is bound to a network interface with ",
          /* @__PURE__ */ u.jsx("span", { className: "num", children: "WP_ADMIN_TOKEN" }),
          " unset, which is fixed on the server, not here."
        ] }) }),
        /* @__PURE__ */ u.jsxs(
          Vn,
          {
            id: "scan",
            icon: /* @__PURE__ */ u.jsx(fh, { size: 12 }),
            title: `What “scan” probes (${H.length} origins)`,
            relevant: U.has("scan"),
            children: [
              /* @__PURE__ */ u.jsx("ul", { className: "wp-scan-candidates", children: H.map((Z) => /* @__PURE__ */ u.jsx("li", { children: /* @__PURE__ */ u.jsx("span", { className: "num", children: Z }) }, Z)) }),
              /* @__PURE__ */ u.jsx("p", { className: "mt-1.5", children: "This page's own origin first — mounting the collector there removes CORS, the Private Network Access preflight and the extra CA in one go — then this page's host and localhost across the ports a collector or its TLS bridge may listen on. An https page only ever gets https candidates, because a cleartext one could never connect." })
            ]
          }
        ),
        /* @__PURE__ */ u.jsxs(Vn, { id: "start", icon: /* @__PURE__ */ u.jsx(jd, { size: 12 }), title: "Start the collector", relevant: U.has("start"), children: [
          /* @__PURE__ */ u.jsx("pre", { className: "num", children: `cd <repo>/workstation-pulse
./run.sh            # build + serve on :8090` }),
          /* @__PURE__ */ u.jsxs("p", { className: "mt-1.5", children: [
            "or ",
            /* @__PURE__ */ u.jsx("span", { className: "num", children: "cd backend && uvicorn app.main:app --port 8090" }),
            "."
          ] })
        ] }),
        /* @__PURE__ */ u.jsxs(Vn, { id: "agent", icon: /* @__PURE__ */ u.jsx(jd, { size: 12 }), title: "Telemetry from another machine", relevant: U.has("agent"), children: [
          /* @__PURE__ */ u.jsx("pre", { className: "num", children: `sudo ./deploy/install.sh   # TLS bridge + systemd services
python3 backend/agent/host-agent.py \\
  --node-id my-workstation \\
  --server ${m} --no-serve   # token via WP_NODE_TOKEN, never --token` }),
          /* @__PURE__ */ u.jsxs("p", { className: "mt-1.5", children: [
            /* @__PURE__ */ u.jsx("span", { className: "num", children: "deploy/workstation-pulse-agent.service" }),
            " is the systemd unit; host agents present the per-node token created under “+ Add Node / BMC”."
          ] })
        ] }),
        /* @__PURE__ */ u.jsxs(Vn, { id: "why", icon: /* @__PURE__ */ u.jsx(Mv, { size: 12 }), title: "How this App connects", relevant: U.has("why"), children: [
          /* @__PURE__ */ u.jsxs("p", { children: [
            "Workstation Pulse is a Sidecar-backed App. The Canvas Extensions API host (API 1) exposes authenticated Agent Server requests, but this Agent Server does not advertise the managed-backend bridge (",
            /* @__PURE__ */ u.jsx("span", { className: "num", children: "canvas_app_backend_bridge_v1" }),
            "), so the App cannot run or proxy the collector for you. The browser opens the WebSocket and REST connection directly to the origin above — an explicitly deployment-specific capability, not portable host API 1 behaviour."
          ] }),
          /* @__PURE__ */ u.jsxs("p", { className: "mt-2", children: [
            "The same dashboard is available standalone at the service origin:",
            " ",
            V.allowed ? /* @__PURE__ */ u.jsxs("a", { className: "inline-flex items-center gap-1 underline", href: V.origin, target: "_blank", rel: "noreferrer", children: [
              /* @__PURE__ */ u.jsx(Mv, { size: 12 }),
              /* @__PURE__ */ u.jsx("span", { className: "num break-all", children: V.origin })
            ] }) : /* @__PURE__ */ u.jsx("span", { className: "num ink-3", children: "no usable origin typed" })
          ] })
        ] })
      ] })
    ] })
  ] });
}
function wd({
  id: a,
  step: i,
  icon: r,
  title: l,
  right: f
}) {
  return /* @__PURE__ */ u.jsxs("div", { className: "wp-section-head", children: [
    /* @__PURE__ */ u.jsx("span", { className: "wp-section-step num", children: i }),
    /* @__PURE__ */ u.jsx("span", { style: { color: "var(--c-live)" }, children: r }),
    /* @__PURE__ */ u.jsx("h3", { id: a, className: "card-title", children: l }),
    f
  ] });
}
function _l({ label: a, children: i }) {
  return /* @__PURE__ */ u.jsxs("div", { className: "wp-status-row", children: [
    /* @__PURE__ */ u.jsx("dt", { className: "label", children: a }),
    /* @__PURE__ */ u.jsx("dd", { className: "text-[0.74rem] font-bold", style: { color: "var(--ink)" }, children: i })
  ] });
}
function Vn({
  id: a,
  icon: i,
  title: r,
  open: l,
  relevant: f,
  children: d
}) {
  return /* @__PURE__ */ u.jsxs(
    "details",
    {
      className: `wp-help-item${f ? " is-relevant" : ""}`,
      id: `wp-help-${a}`,
      open: l,
      children: [
        /* @__PURE__ */ u.jsxs("summary", { children: [
          /* @__PURE__ */ u.jsx(oh, { size: 12 }),
          /* @__PURE__ */ u.jsx("span", { style: { color: "var(--ink-2)" }, children: i }),
          /* @__PURE__ */ u.jsx("span", { children: r })
        ] }),
        /* @__PURE__ */ u.jsx("div", { className: "wp-help-body", children: d })
      ]
    }
  );
}
function FA(a, i) {
  if (!a.allowed)
    switch (a.code) {
      case "mixed-content":
        return "this page is https — the browser blocks an http origin, so use the TLS bridge origin";
      case "cleartext":
        return "a remote collector needs an https origin, or the wss telemetry stream cannot open either";
      case "page":
        return "this page is not served over http(s), so no collector can be reached from it";
      default:
        return i.trim() ? "an origin is scheme://host[:port], e.g. https://workstation:8443" : "enter the collector origin, or use scan";
    }
  return uc(a.origin) ? "loopback is this browser's own machine — point elsewhere for a collector that runs on another host" : a.origin.startsWith("https:") ? "https origins reach the collector through the TLS bridge, and stream telemetry over wss" : "this page is http, so the collector's http origin and its ws:// telemetry stream are both reachable";
}
function WA(a) {
  switch (a?.cause) {
    case "denied":
      return `The collector refused: HTTP ${a.httpStatus ?? "?"}`;
    case "policy":
      return "The browser blocked this origin";
    case "timeout":
      return "The connection opened, the service never answered";
    case "tls":
      return "The TLS handshake failed";
    case "protocol":
      return "It answered, but not as a collector";
    case "origin":
      return "That origin cannot be used";
    default:
      return "Nothing answered on that origin";
  }
}
const IA = "data-wp-style";
function eE(a, i) {
  const { container: r, path: l, navigate: f } = i, d = document.createElement("style");
  d.setAttribute(IA, a.extension.name), d.textContent = $S, document.head.append(d);
  const h = document.createElement("div");
  h.className = "wp-app", r.append(h);
  const m = document.createElement("div");
  m.className = "wp-root";
  const y = XA(m);
  m.dataset.theme = y, h.append(m);
  let x = XS.createRoot(m);
  return x.render(
    /* @__PURE__ */ u.jsx(O.StrictMode, { children: /* @__PURE__ */ u.jsx(ZA, { host: a, route: l, navigate: f }) })
  ), l.split("/")[0], () => {
    x?.unmount(), x = null, re.reset(), UA(), d.remove(), h.remove();
  };
}
function nE(a) {
  if (a.apiVersion !== "1")
    throw new Error(
      `Workstation Pulse requires Agent Canvas host API 1 (this host reports ${JSON.stringify(a.apiVersion)}).`
    );
  const i = a.registerPage(
    "pulse",
    (r) => eE(a, r)
  );
  return () => {
    i();
  };
}
export {
  nE as activate
};
