var Kf = { exports: {} }, Tl = {};
var gv;
function kS() {
  if (gv) return Tl;
  gv = 1;
  var a = /* @__PURE__ */ Symbol.for("react.transitional.element"), i = /* @__PURE__ */ Symbol.for("react.fragment");
  function l(r, f, d) {
    var h = null;
    if (d !== void 0 && (h = "" + d), f.key !== void 0 && (h = "" + f.key), "key" in f) {
      d = {};
      for (var m in f)
        m !== "key" && (d[m] = f[m]);
    } else d = f;
    return f = d.ref, {
      $$typeof: a,
      type: r,
      key: h,
      ref: f !== void 0 ? f : null,
      props: d
    };
  }
  return Tl.Fragment = i, Tl.jsx = l, Tl.jsxs = l, Tl;
}
var vv;
function AS() {
  return vv || (vv = 1, Kf.exports = kS()), Kf.exports;
}
var u = AS(), Qf = { exports: {} }, dt = {};
var yv;
function ES() {
  if (yv) return dt;
  yv = 1;
  var a = /* @__PURE__ */ Symbol.for("react.transitional.element"), i = /* @__PURE__ */ Symbol.for("react.portal"), l = /* @__PURE__ */ Symbol.for("react.fragment"), r = /* @__PURE__ */ Symbol.for("react.strict_mode"), f = /* @__PURE__ */ Symbol.for("react.profiler"), d = /* @__PURE__ */ Symbol.for("react.consumer"), h = /* @__PURE__ */ Symbol.for("react.context"), m = /* @__PURE__ */ Symbol.for("react.forward_ref"), y = /* @__PURE__ */ Symbol.for("react.suspense"), x = /* @__PURE__ */ Symbol.for("react.memo"), v = /* @__PURE__ */ Symbol.for("react.lazy"), g = /* @__PURE__ */ Symbol.for("react.activity"), w = /* @__PURE__ */ Symbol.for("react.view_transition"), T = Symbol.iterator;
  function A(N) {
    return N === null || typeof N != "object" ? null : (N = T && N[T] || N["@@iterator"], typeof N == "function" ? N : null);
  }
  var k = {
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
  function q(N, $, et) {
    this.props = N, this.context = $, this.refs = V, this.updater = et || k;
  }
  q.prototype.isReactComponent = {}, q.prototype.setState = function(N, $) {
    if (typeof N != "object" && typeof N != "function" && N != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, N, $, "setState");
  }, q.prototype.forceUpdate = function(N) {
    this.updater.enqueueForceUpdate(this, N, "forceUpdate");
  };
  function L() {
  }
  L.prototype = q.prototype;
  function H(N, $, et) {
    this.props = N, this.context = $, this.refs = V, this.updater = et || k;
  }
  var K = H.prototype = new L();
  K.constructor = H, C(K, q.prototype), K.isPureReactComponent = !0;
  var Y = Array.isArray;
  function Q() {
  }
  var G = { H: null, A: null, T: null, S: null }, at = Object.prototype.hasOwnProperty;
  function P(N, $, et) {
    var st = et.ref;
    return {
      $$typeof: a,
      type: N,
      key: $,
      ref: st !== void 0 ? st : null,
      props: et
    };
  }
  function rt(N, $) {
    return P(N.type, $, N.props);
  }
  function Z(N) {
    return typeof N == "object" && N !== null && N.$$typeof === a;
  }
  function Lt(N) {
    var $ = { "=": "=0", ":": "=2" };
    return "$" + N.replace(/[=:]/g, function(et) {
      return $[et];
    });
  }
  var Gt = /\/+/g;
  function Ct(N, $) {
    return typeof N == "object" && N !== null && N.key != null ? Lt("" + N.key) : $.toString(36);
  }
  function X(N) {
    switch (N.status) {
      case "fulfilled":
        return N.value;
      case "rejected":
        throw N.reason;
      default:
        switch (typeof N.status == "string" ? N.then(Q, Q) : (N.status = "pending", N.then(
          function($) {
            N.status === "pending" && (N.status = "fulfilled", N.value = $);
          },
          function($) {
            N.status === "pending" && (N.status = "rejected", N.reason = $);
          }
        )), N.status) {
          case "fulfilled":
            return N.value;
          case "rejected":
            throw N.reason;
        }
    }
    throw N;
  }
  function ot(N, $, et, st, kt) {
    var At = typeof N;
    (At === "undefined" || At === "boolean") && (N = null);
    var _t = !1;
    if (N === null) _t = !0;
    else
      switch (At) {
        case "bigint":
        case "string":
        case "number":
          _t = !0;
          break;
        case "object":
          switch (N.$$typeof) {
            case a:
            case i:
              _t = !0;
              break;
            case v:
              return _t = N._init, ot(
                _t(N._payload),
                $,
                et,
                st,
                kt
              );
          }
      }
    if (_t)
      return kt = kt(N), _t = st === "" ? "." + Ct(N, 0) : st, Y(kt) ? (et = "", _t != null && (et = _t.replace(Gt, "$&/") + "/"), ot(kt, $, et, "", function(qn) {
        return qn;
      })) : kt != null && (Z(kt) && (kt = rt(
        kt,
        et + (kt.key == null || N && N.key === kt.key ? "" : ("" + kt.key).replace(
          Gt,
          "$&/"
        ) + "/") + _t
      )), $.push(kt)), 1;
    _t = 0;
    var nt = st === "" ? "." : st + ":";
    if (Y(N))
      for (var ft = 0; ft < N.length; ft++)
        st = N[ft], At = nt + Ct(st, ft), _t += ot(
          st,
          $,
          et,
          At,
          kt
        );
    else if (ft = A(N), typeof ft == "function")
      for (N = ft.call(N), ft = 0; !(st = N.next()).done; )
        st = st.value, At = nt + Ct(st, ft++), _t += ot(
          st,
          $,
          et,
          At,
          kt
        );
    else if (At === "object") {
      if (typeof N.then == "function")
        return ot(
          X(N),
          $,
          et,
          st,
          kt
        );
      throw $ = String(N), Error(
        "Objects are not valid as a React child (found: " + ($ === "[object Object]" ? "object with keys {" + Object.keys(N).join(", ") + "}" : $) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return _t;
  }
  function W(N, $, et) {
    if (N == null) return N;
    var st = [], kt = 0;
    return ot(N, st, "", "", function(At) {
      return $.call(et, At, kt++);
    }), st;
  }
  function mt(N) {
    if (N._status === -1) {
      var $ = N._result, et = $();
      et.then(
        function(st) {
          (N._status === 0 || N._status === -1) && (N._status = 1, N._result = st, et.status === void 0 && (et.status = "fulfilled", et.value = st));
        },
        function(st) {
          (N._status === 0 || N._status === -1) && (N._status = 2, N._result = st, et.status === void 0 && (et.status = "rejected", et.reason = st));
        }
      ), N._status === -1 && (N._status = 0, N._result = et);
    }
    if (N._status === 1) return N._result.default;
    throw N._result;
  }
  var yt = typeof reportError == "function" ? reportError : function(N) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var $ = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof N == "object" && N !== null && typeof N.message == "string" ? String(N.message) : String(N),
        error: N
      });
      if (!window.dispatchEvent($)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", N);
      return;
    }
    console.error(N);
  };
  function Ft(N) {
    var $ = G.T, et = {};
    et.types = $ !== null ? $.types : null, G.T = et;
    try {
      var st = N(), kt = G.S;
      kt !== null && kt(et, st), typeof st == "object" && st !== null && typeof st.then == "function" && st.then(Q, yt);
    } catch (At) {
      yt(At);
    } finally {
      $ !== null && et.types !== null && ($.types = et.types), G.T = $;
    }
  }
  function Oe(N) {
    var $ = G.T;
    if ($ !== null) {
      var et = $.types;
      et === null ? $.types = [N] : et.indexOf(N) === -1 && et.push(N);
    } else Ft(Oe.bind(null, N));
  }
  var ct = {
    map: W,
    forEach: function(N, $, et) {
      W(
        N,
        function() {
          $.apply(this, arguments);
        },
        et
      );
    },
    count: function(N) {
      var $ = 0;
      return W(N, function() {
        $++;
      }), $;
    },
    toArray: function(N) {
      return W(N, function($) {
        return $;
      }) || [];
    },
    only: function(N) {
      if (!Z(N))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return N;
    }
  };
  return dt.Activity = g, dt.Children = ct, dt.Component = q, dt.Fragment = l, dt.Profiler = f, dt.PureComponent = H, dt.StrictMode = r, dt.Suspense = y, dt.ViewTransition = w, dt.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = G, dt.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(N) {
      return G.H.useMemoCache(N);
    }
  }, dt.addTransitionType = Oe, dt.cache = function(N) {
    return function() {
      return N.apply(null, arguments);
    };
  }, dt.cacheSignal = function() {
    return null;
  }, dt.cloneElement = function(N, $, et) {
    if (N == null)
      throw Error(
        "The argument must be a React element, but you passed " + N + "."
      );
    var st = C({}, N.props), kt = N.key;
    if ($ != null)
      for (At in $.key !== void 0 && (kt = "" + $.key), $)
        !at.call($, At) || At === "key" || At === "__self" || At === "__source" || At === "ref" && $.ref === void 0 || (st[At] = $[At]);
    var At = arguments.length - 2;
    if (At === 1) st.children = et;
    else if (1 < At) {
      for (var _t = Array(At), nt = 0; nt < At; nt++)
        _t[nt] = arguments[nt + 2];
      st.children = _t;
    }
    return P(N.type, kt, st);
  }, dt.createContext = function(N) {
    return N = {
      $$typeof: h,
      _currentValue: N,
      _currentValue2: N,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, N.Provider = N, N.Consumer = {
      $$typeof: d,
      _context: N
    }, N;
  }, dt.createElement = function(N, $, et) {
    var st, kt = {}, At = null;
    if ($ != null)
      for (st in $.key !== void 0 && (At = "" + $.key), $)
        at.call($, st) && st !== "key" && st !== "__self" && st !== "__source" && (kt[st] = $[st]);
    var _t = arguments.length - 2;
    if (_t === 1) kt.children = et;
    else if (1 < _t) {
      for (var nt = Array(_t), ft = 0; ft < _t; ft++)
        nt[ft] = arguments[ft + 2];
      kt.children = nt;
    }
    if (N && N.defaultProps)
      for (st in _t = N.defaultProps, _t)
        kt[st] === void 0 && (kt[st] = _t[st]);
    return P(N, At, kt);
  }, dt.createRef = function() {
    return { current: null };
  }, dt.forwardRef = function(N) {
    return { $$typeof: m, render: N };
  }, dt.isValidElement = Z, dt.lazy = function(N) {
    return {
      $$typeof: v,
      _payload: { _status: -1, _result: N },
      _init: mt
    };
  }, dt.memo = function(N, $) {
    return {
      $$typeof: x,
      type: N,
      compare: $ === void 0 ? null : $
    };
  }, dt.startTransition = Ft, dt.unstable_useCacheRefresh = function() {
    return G.H.useCacheRefresh();
  }, dt.use = function(N) {
    return G.H.use(N);
  }, dt.useActionState = function(N, $, et) {
    return G.H.useActionState(N, $, et);
  }, dt.useCallback = function(N, $) {
    return G.H.useCallback(N, $);
  }, dt.useContext = function(N) {
    return G.H.useContext(N);
  }, dt.useDebugValue = function() {
  }, dt.useDeferredValue = function(N, $) {
    return G.H.useDeferredValue(N, $);
  }, dt.useEffect = function(N, $) {
    return G.H.useEffect(N, $);
  }, dt.useEffectEvent = function(N) {
    return G.H.useEffectEvent(N);
  }, dt.useId = function() {
    return G.H.useId();
  }, dt.useImperativeHandle = function(N, $, et) {
    return G.H.useImperativeHandle(N, $, et);
  }, dt.useInsertionEffect = function(N, $) {
    return G.H.useInsertionEffect(N, $);
  }, dt.useLayoutEffect = function(N, $) {
    return G.H.useLayoutEffect(N, $);
  }, dt.useMemo = function(N, $) {
    return G.H.useMemo(N, $);
  }, dt.useOptimistic = function(N, $) {
    return G.H.useOptimistic(N, $);
  }, dt.useReducer = function(N, $, et) {
    return G.H.useReducer(N, $, et);
  }, dt.useRef = function(N) {
    return G.H.useRef(N);
  }, dt.useState = function(N) {
    return G.H.useState(N);
  }, dt.useSyncExternalStore = function(N, $, et) {
    return G.H.useSyncExternalStore(
      N,
      $,
      et
    );
  }, dt.useTransition = function() {
    return G.H.useTransition();
  }, dt.version = "19.3.1", dt;
}
var xv;
function ih() {
  return xv || (xv = 1, Qf.exports = ES()), Qf.exports;
}
var O = ih(), Pf = { exports: {} }, jl = {}, Jf = { exports: {} }, Ff = {};
var bv;
function _S() {
  return bv || (bv = 1, (function(a) {
    function i(X, ot) {
      var W = X.length;
      X.push(ot);
      t: for (; 0 < W; ) {
        var mt = W - 1 >>> 1, yt = X[mt];
        if (0 < f(yt, ot))
          X[mt] = ot, X[W] = yt, W = mt;
        else break t;
      }
    }
    function l(X) {
      return X.length === 0 ? null : X[0];
    }
    function r(X) {
      if (X.length === 0) return null;
      var ot = X[0], W = X.pop();
      if (W !== ot) {
        X[0] = W;
        t: for (var mt = 0, yt = X.length, Ft = yt >>> 1; mt < Ft; ) {
          var Oe = 2 * (mt + 1) - 1, ct = X[Oe], N = Oe + 1, $ = X[N];
          if (0 > f(ct, W))
            N < yt && 0 > f($, ct) ? (X[mt] = $, X[N] = W, mt = N) : (X[mt] = ct, X[Oe] = W, mt = Oe);
          else if (N < yt && 0 > f($, W))
            X[mt] = $, X[N] = W, mt = N;
          else break t;
        }
      }
      return ot;
    }
    function f(X, ot) {
      var W = X.sortIndex - ot.sortIndex;
      return W !== 0 ? W : X.id - ot.id;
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
    var y = [], x = [], v = 1, g = null, w = 3, T = !1, A = !1, k = !1, C = !1, V = typeof setTimeout == "function" ? setTimeout : null, q = typeof clearTimeout == "function" ? clearTimeout : null, L = typeof setImmediate < "u" ? setImmediate : null;
    function H(X) {
      for (var ot = l(x); ot !== null; ) {
        if (ot.callback === null) r(x);
        else if (ot.startTime <= X)
          r(x), ot.sortIndex = ot.expirationTime, i(y, ot);
        else break;
        ot = l(x);
      }
    }
    function K(X) {
      if (k = !1, H(X), !A)
        if (l(y) !== null)
          A = !0, Y || (Y = !0, Z());
        else {
          var ot = l(x);
          ot !== null && Ct(K, ot.startTime - X);
        }
    }
    var Y = !1, Q = -1, G = 5, at = -1;
    function P() {
      return C ? !0 : !(a.unstable_now() - at < G);
    }
    function rt() {
      if (C = !1, Y) {
        var X = a.unstable_now();
        at = X;
        var ot = !0;
        try {
          t: {
            A = !1, k && (k = !1, q(Q), Q = -1), T = !0;
            var W = w;
            try {
              e: {
                for (H(X), g = l(y); g !== null && !(g.expirationTime > X && P()); ) {
                  var mt = g.callback;
                  if (typeof mt == "function") {
                    g.callback = null, w = g.priorityLevel;
                    var yt = mt(
                      g.expirationTime <= X
                    );
                    if (X = a.unstable_now(), typeof yt == "function") {
                      g.callback = yt, H(X), ot = !0;
                      break e;
                    }
                    g === l(y) && r(y), H(X);
                  } else r(y);
                  g = l(y);
                }
                if (g !== null) ot = !0;
                else {
                  var Ft = l(x);
                  Ft !== null && Ct(
                    K,
                    Ft.startTime - X
                  ), ot = !1;
                }
              }
              break t;
            } finally {
              g = null, w = W, T = !1;
            }
            ot = void 0;
          }
        } finally {
          ot ? Z() : Y = !1;
        }
      }
    }
    var Z;
    if (typeof L == "function")
      Z = function() {
        L(rt);
      };
    else if (typeof MessageChannel < "u") {
      var Lt = new MessageChannel(), Gt = Lt.port2;
      Lt.port1.onmessage = rt, Z = function() {
        Gt.postMessage(null);
      };
    } else
      Z = function() {
        V(rt, 0);
      };
    function Ct(X, ot) {
      Q = V(function() {
        X(a.unstable_now());
      }, ot);
    }
    a.unstable_IdlePriority = 5, a.unstable_ImmediatePriority = 1, a.unstable_LowPriority = 4, a.unstable_NormalPriority = 3, a.unstable_Profiling = null, a.unstable_UserBlockingPriority = 2, a.unstable_cancelCallback = function(X) {
      X.callback = null;
    }, a.unstable_forceFrameRate = function(X) {
      0 > X || 125 < X ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : G = 0 < X ? Math.floor(1e3 / X) : 5;
    }, a.unstable_getCurrentPriorityLevel = function() {
      return w;
    }, a.unstable_next = function(X) {
      switch (w) {
        case 1:
        case 2:
        case 3:
          var ot = 3;
          break;
        default:
          ot = w;
      }
      var W = w;
      w = ot;
      try {
        return X();
      } finally {
        w = W;
      }
    }, a.unstable_requestPaint = function() {
      C = !0;
    }, a.unstable_runWithPriority = function(X, ot) {
      switch (X) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          X = 3;
      }
      var W = w;
      w = X;
      try {
        return ot();
      } finally {
        w = W;
      }
    }, a.unstable_scheduleCallback = function(X, ot, W) {
      var mt = a.unstable_now();
      switch (typeof W == "object" && W !== null ? (W = W.delay, W = typeof W == "number" && 0 < W ? mt + W : mt) : W = mt, X) {
        case 1:
          var yt = -1;
          break;
        case 2:
          yt = 250;
          break;
        case 5:
          yt = 1073741823;
          break;
        case 4:
          yt = 1e4;
          break;
        default:
          yt = 5e3;
      }
      return yt = W + yt, X = {
        id: v++,
        callback: ot,
        priorityLevel: X,
        startTime: W,
        expirationTime: yt,
        sortIndex: -1
      }, W > mt ? (X.sortIndex = W, i(x, X), l(y) === null && X === l(x) && (k ? (q(Q), Q = -1) : k = !0, Ct(K, W - mt))) : (X.sortIndex = yt, i(y, X), A || T || (A = !0, Y || (Y = !0, Z()))), X;
    }, a.unstable_shouldYield = P, a.unstable_wrapCallback = function(X) {
      var ot = w;
      return function() {
        var W = w;
        w = ot;
        try {
          return X.apply(this, arguments);
        } finally {
          w = W;
        }
      };
    };
  })(Ff)), Ff;
}
var wv;
function MS() {
  return wv || (wv = 1, Jf.exports = _S()), Jf.exports;
}
var Wf = { exports: {} }, ye = {};
var Sv;
function CS() {
  if (Sv) return ye;
  Sv = 1;
  var a = ih();
  function i(v) {
    var g = "https://react.dev/errors/" + v;
    if (1 < arguments.length) {
      g += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var w = 2; w < arguments.length; w++)
        g += "&args[]=" + encodeURIComponent(arguments[w]);
    }
    return "Minified React error #" + v + "; visit " + g + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function l() {
  }
  var r = {
    d: {
      f: l,
      r: function() {
        throw Error(i(522));
      },
      D: l,
      C: l,
      L: l,
      m: l,
      X: l,
      S: l,
      M: l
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
  return ye.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = r, ye.browser = function(v) {
    return { $$typeof: d, _reason: v };
  }, ye.createPortal = function(v, g) {
    var w = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!g || g.nodeType !== 1 && g.nodeType !== 9 && g.nodeType !== 11)
      throw Error(i(299));
    return m(v, g, null, w);
  }, ye.flushSync = function(v) {
    var g = y.T, w = r.p;
    try {
      if (y.T = null, r.p = 2, v) return v();
    } finally {
      y.T = g, r.p = w, r.d.f();
    }
  }, ye.preconnect = function(v, g) {
    typeof v == "string" && (g ? (g = g.crossOrigin, g = typeof g == "string" ? g === "use-credentials" ? g : "" : void 0) : g = null, r.d.C(v, g));
  }, ye.prefetchDNS = function(v) {
    typeof v == "string" && r.d.D(v);
  }, ye.preinit = function(v, g) {
    if (typeof v == "string" && g && typeof g.as == "string") {
      var w = g.as, T = x(w, g.crossOrigin), A = typeof g.integrity == "string" ? g.integrity : void 0, k = typeof g.fetchPriority == "string" ? g.fetchPriority : void 0;
      w === "style" ? r.d.S(
        v,
        typeof g.precedence == "string" ? g.precedence : void 0,
        {
          crossOrigin: T,
          integrity: A,
          fetchPriority: k
        }
      ) : w === "script" && r.d.X(v, {
        crossOrigin: T,
        integrity: A,
        fetchPriority: k,
        nonce: typeof g.nonce == "string" ? g.nonce : void 0
      });
    }
  }, ye.preinitModule = function(v, g) {
    if (typeof v == "string")
      if (typeof g == "object" && g !== null) {
        if (g.as == null || g.as === "script") {
          var w = x(
            g.as,
            g.crossOrigin
          );
          r.d.M(v, {
            crossOrigin: w,
            integrity: typeof g.integrity == "string" ? g.integrity : void 0,
            nonce: typeof g.nonce == "string" ? g.nonce : void 0,
            fetchPriority: typeof g.fetchPriority == "string" ? g.fetchPriority : void 0
          });
        }
      } else g == null && r.d.M(v);
  }, ye.preload = function(v, g) {
    if (typeof v == "string" && typeof g == "object" && g !== null && typeof g.as == "string") {
      var w = g.as, T = x(w, g.crossOrigin);
      r.d.L(v, w, {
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
  }, ye.preloadModule = function(v, g) {
    if (typeof v == "string")
      if (g) {
        var w = x(g.as, g.crossOrigin);
        r.d.m(v, {
          as: typeof g.as == "string" && g.as !== "script" ? g.as : void 0,
          crossOrigin: w,
          integrity: typeof g.integrity == "string" ? g.integrity : void 0,
          nonce: typeof g.nonce == "string" ? g.nonce : void 0,
          fetchPriority: typeof g.fetchPriority == "string" ? g.fetchPriority : void 0
        });
      } else r.d.m(v);
  }, ye.requestFormReset = function(v) {
    r.d.r(v);
  }, ye.unstable_batchedUpdates = function(v, g) {
    return v(g);
  }, ye.useFormState = function(v, g, w) {
    return y.H.useFormState(v, g, w);
  }, ye.useFormStatus = function() {
    return y.H.useHostTransitionStatus();
  }, ye.version = "19.3.1", ye;
}
var Tv;
function zS() {
  if (Tv) return Wf.exports;
  Tv = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (i) {
        console.error(i);
      }
  }
  return a(), Wf.exports = CS(), Wf.exports;
}
var jv;
function OS() {
  if (jv) return jl;
  jv = 1;
  var a = MS(), i = ih(), l = zS();
  function r(t) {
    var e = "https://react.dev/errors/" + t;
    if (1 < arguments.length) {
      e += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var n = 2; n < arguments.length; n++)
        e += "&args[]=" + encodeURIComponent(arguments[n]);
    }
    return "Minified React error #" + t + "; visit " + e + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function f(t) {
    return !(!t || t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11);
  }
  function d(t) {
    for (var e = t, n = e; n && !n.alternate; )
      e = n, (e.flags & 4098) !== 0 && (t = e.return), n = e.return;
    for (; e.return; ) e = e.return;
    return e.tag === 3 ? t : null;
  }
  function h(t) {
    if (t.tag === 13) {
      var e = t.memoizedState;
      if (e === null && (t = t.alternate, t !== null && (e = t.memoizedState)), e !== null) return e.dehydrated;
    }
    return null;
  }
  function m(t) {
    if (t.tag === 31) {
      var e = t.memoizedState;
      if (e === null && (t = t.alternate, t !== null && (e = t.memoizedState)), e !== null) return e.dehydrated;
    }
    return null;
  }
  function y(t) {
    if (d(t) !== t)
      throw Error(r(188));
  }
  function x(t) {
    var e = t.alternate;
    if (!e) {
      if (e = d(t), e === null) throw Error(r(188));
      return e !== t ? null : t;
    }
    for (var n = t, s = e; ; ) {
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
          if (c === n) return y(o), t;
          if (c === s) return y(o), e;
          c = c.sibling;
        }
        throw Error(r(188));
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
          if (!p) throw Error(r(189));
        }
      }
      if (n.alternate !== s) throw Error(r(190));
    }
    if (n.tag !== 3) throw Error(r(188));
    return n.stateNode.current === n ? t : e;
  }
  function v(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t;
    for (t = t.child; t !== null; ) {
      if (e = v(t), e !== null) return e;
      t = t.sibling;
    }
    return null;
  }
  function g(t, e, n, s, o, c) {
    for (; t !== null; ) {
      if ((t.tag === 5 || t.tag === 27 || t.tag === 6) && n(t, s, o, c) || (t.tag !== 22 || t.memoizedState === null) && (e || t.tag !== 5 && t.tag !== 27) && g(
        t.child,
        e,
        n,
        s,
        o,
        c
      ))
        return !0;
      t = t.sibling;
    }
    return !1;
  }
  function w(t) {
    for (t = t.return; t !== null; ) {
      if (t.tag === 3 || t.tag === 5 || t.tag === 27) return t;
      t = t.return;
    }
    return null;
  }
  function T(t) {
    var e = !1;
    for (t = t.return; t !== null && (t.tag === 4 && (e = !0), !(t.tag === 3 || t.tag === 5 || t.tag === 27)); )
      t = t.return;
    return e;
  }
  function A(t) {
    var e = [null, null], n = w(t);
    return n === null || k(
      e,
      t,
      n.child,
      { foundSelf: !1 }
    ), e;
  }
  function k(t, e, n, s) {
    for (; n !== null; ) {
      if (n === e) s.foundSelf = !0;
      else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
        if (s.foundSelf) return t[1] = n, !0;
        t[0] = n;
      } else if ((n.tag !== 22 || n.memoizedState === null) && k(
        t,
        e,
        n.child,
        s
      ))
        return !0;
      n = n.sibling;
    }
    return !1;
  }
  function C(t) {
    switch (t.tag) {
      case 5:
      case 27:
      case 6:
        return t.stateNode;
      case 3:
        return t.stateNode.containerInfo;
      default:
        throw Error(r(559));
    }
  }
  var V = null, q = null;
  function L(t, e, n) {
    return t === n ? !0 : t === e ? (V = t, !0) : !1;
  }
  function H(t, e, n) {
    return t === n ? (q = t, !1) : t === e ? (q !== null && (V = t), !0) : !1;
  }
  function K(t) {
    if (t === null) return null;
    do
      t = t === null ? null : t.return;
    while (t && t.tag !== 5 && t.tag !== 27 && t.tag !== 3);
    return t || null;
  }
  function Y(t, e, n) {
    for (var s = 0, o = t; o; o = n(o)) s++;
    o = 0;
    for (var c = e; c; c = n(c)) o++;
    for (; 0 < s - o; ) t = n(t), s--;
    for (; 0 < o - s; ) e = n(e), o--;
    for (; s--; ) {
      if (t === e || e !== null && t === e.alternate)
        return t;
      t = n(t), e = n(e);
    }
    return null;
  }
  var Q = Object.assign, G = /* @__PURE__ */ Symbol.for("react.element"), at = /* @__PURE__ */ Symbol.for("react.transitional.element"), P = /* @__PURE__ */ Symbol.for("react.portal"), rt = /* @__PURE__ */ Symbol.for("react.fragment"), Z = /* @__PURE__ */ Symbol.for("react.strict_mode"), Lt = /* @__PURE__ */ Symbol.for("react.profiler"), Gt = /* @__PURE__ */ Symbol.for("react.consumer"), Ct = /* @__PURE__ */ Symbol.for("react.context"), X = /* @__PURE__ */ Symbol.for("react.forward_ref"), ot = /* @__PURE__ */ Symbol.for("react.suspense"), W = /* @__PURE__ */ Symbol.for("react.suspense_list"), mt = /* @__PURE__ */ Symbol.for("react.memo"), yt = /* @__PURE__ */ Symbol.for("react.lazy"), Ft = /* @__PURE__ */ Symbol.for("react.activity"), Oe = /* @__PURE__ */ Symbol.for("react.legacy_hidden"), ct = /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel"), N = /* @__PURE__ */ Symbol.for("react.view_transition"), $ = /* @__PURE__ */ Symbol.for("react.recoverable"), et = Symbol.iterator;
  function st(t) {
    return t === null || typeof t != "object" ? null : (t = et && t[et] || t["@@iterator"], typeof t == "function" ? t : null);
  }
  var kt = /* @__PURE__ */ Symbol.for("react.client.reference");
  function At(t) {
    if (t == null) return null;
    if (typeof t == "function")
      return t.$$typeof === kt ? null : t.displayName || t.name || null;
    if (typeof t == "string") return t;
    switch (t) {
      case rt:
        return "Fragment";
      case Lt:
        return "Profiler";
      case Z:
        return "StrictMode";
      case ot:
        return "Suspense";
      case W:
        return "SuspenseList";
      case Ft:
        return "Activity";
      case N:
        return "ViewTransition";
    }
    if (typeof t == "object")
      switch (t.$$typeof) {
        case P:
          return "Portal";
        case Ct:
          return t.displayName || "Context";
        case Gt:
          return (t._context.displayName || "Context") + ".Consumer";
        case X:
          var e = t.render;
          return t = t.displayName, t || (t = e.displayName || e.name || "", t = t !== "" ? "ForwardRef(" + t + ")" : "ForwardRef"), t;
        case mt:
          return e = t.displayName || null, e !== null ? e : At(t.type) || "Memo";
        case yt:
          e = t._payload, t = t._init;
          try {
            return At(t(e));
          } catch {
          }
      }
    return null;
  }
  var _t = Array.isArray, nt = i.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ft = l.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, qn = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, fc = [], bi = -1;
  function jn(t) {
    return { current: t };
  }
  function fe(t) {
    0 > bi || (t.current = fc[bi], fc[bi] = null, bi--);
  }
  function Ht(t, e) {
    bi++, fc[bi] = t.current, t.current = e;
  }
  var Nn = jn(null), _s = jn(null), ra = jn(null), Pl = jn(null);
  function Jl(t, e) {
    switch (Ht(ra, e), Ht(_s, t), Ht(Nn, null), e.nodeType) {
      case 9:
      case 11:
        t = (t = e.documentElement) && (t = t.namespaceURI) ? Ng(t) : 0;
        break;
      default:
        if (t = e.tagName, e = e.namespaceURI)
          e = Ng(e), t = kg(e, t);
        else
          switch (t) {
            case "svg":
              t = 1;
              break;
            case "math":
              t = 2;
              break;
            default:
              t = 0;
          }
    }
    fe(Nn), Ht(Nn, t);
  }
  function wi() {
    fe(Nn), fe(_s), fe(ra);
  }
  function dc(t) {
    var e = t.memoizedState;
    e !== null && (os._currentValue = e.memoizedState, Ht(Pl, t)), e = Nn.current;
    var n = kg(e, t.type);
    e !== n && (Ht(_s, t), Ht(Nn, n));
  }
  function Fl(t) {
    _s.current === t && (fe(Nn), fe(_s)), Pl.current === t && (fe(Pl), os._currentValue = qn);
  }
  var hc, Zh;
  function oa(t) {
    if (hc === void 0)
      try {
        throw Error();
      } catch (n) {
        var e = n.stack.trim().match(/\n( *(at )?)/);
        hc = e && e[1] || "", Zh = -1 < n.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < n.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + hc + t + Zh;
  }
  var mc = !1;
  function pc(t, e) {
    if (!t || mc) return "";
    mc = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var s = {
        DetermineComponentFrameRoot: function() {
          try {
            if (e) {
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
                Reflect.construct(t, [], B);
              } else {
                try {
                  B.call();
                } catch (J) {
                  E = J;
                }
                B = !1;
                try {
                  var D = Object.getOwnPropertyDescriptor(
                    t.prototype,
                    "props"
                  );
                  Object.defineProperty(t.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), B = !0, new t();
                } finally {
                  B && (D !== void 0 ? Object.defineProperty(t.prototype, "props", D) : delete t.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (J) {
                E = J;
              }
              (B = t()) && typeof B.catch == "function" && B.catch(function() {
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
                  var R = `
` + S[s].replace(" at new ", " at ");
                  return t.displayName && R.includes("<anonymous>") && (R = R.replace("<anonymous>", t.displayName)), R;
                }
              while (1 <= s && 0 <= o);
            break;
          }
      }
    } finally {
      mc = !1, Error.prepareStackTrace = n;
    }
    return (n = t ? t.displayName || t.name : "") ? oa(n) : "";
  }
  function Mb(t, e) {
    switch (t.tag) {
      case 26:
      case 27:
      case 5:
        return oa(t.type);
      case 16:
        return oa("Lazy");
      case 13:
        return t.child !== e && e !== null ? oa("Suspense Fallback") : oa("Suspense");
      case 19:
        return oa("SuspenseList");
      case 0:
      case 15:
        return pc(t.type, !1);
      case 11:
        return pc(t.type.render, !1);
      case 1:
        return pc(t.type, !0);
      case 31:
        return oa("Activity");
      case 30:
        return oa("ViewTransition");
      default:
        return "";
    }
  }
  function Kh(t) {
    try {
      var e = "", n = null;
      do
        e += Mb(t, n), n = t, t = t.return;
      while (t);
      return e;
    } catch (s) {
      return `
Error generating stack: ` + s.message + `
` + s.stack;
    }
  }
  var gc = Object.prototype.hasOwnProperty, vc = a.unstable_scheduleCallback, yc = a.unstable_cancelCallback, Cb = a.unstable_shouldYield, zb = a.unstable_requestPaint, De = a.unstable_now, Ob = a.unstable_getCurrentPriorityLevel, Qh = a.unstable_ImmediatePriority, Ph = a.unstable_UserBlockingPriority, Wl = a.unstable_NormalPriority, Db = a.unstable_LowPriority, Jh = a.unstable_IdlePriority, Rb = a.log, Vb = a.unstable_setDisableYieldValue, Ms = null, Re = null;
  function ca(t) {
    if (typeof Rb == "function" && Vb(t), Re && typeof Re.setStrictMode == "function")
      try {
        Re.setStrictMode(Ms, t);
      } catch {
      }
  }
  var Ve = Math.clz32 ? Math.clz32 : Bb, Lb = Math.log, Ub = Math.LN2;
  function Bb(t) {
    return t >>>= 0, t === 0 ? 32 : 31 - (Lb(t) / Ub | 0) | 0;
  }
  var Il = 256, tr = 262144, er = 4194304;
  function Ga(t) {
    var e = t & 42;
    if (e !== 0) return e;
    switch (t & -t) {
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
        return t & -t;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return t & 62914560;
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
        return t;
    }
  }
  function nr(t, e, n) {
    var s = t.pendingLanes;
    if (s === 0) return 0;
    var o = 0, c = t.suspendedLanes, p = t.pingedLanes;
    t = t.warmLanes;
    var b = s & 134217727;
    return b !== 0 ? (s = b & ~c, s !== 0 ? o = Ga(s) : (p &= b, p !== 0 ? o = Ga(p) : n || (n = b & ~t, n !== 0 && (o = Ga(n))))) : (b = s & ~c, b !== 0 ? o = Ga(b) : p !== 0 ? o = Ga(p) : n || (n = s & ~t, n !== 0 && (o = Ga(n)))), o === 0 ? 0 : e !== 0 && e !== o && (e & c) === 0 && (c = o & -o, n = e & -e, c >= n || c === 32 && (n & 4194048) !== 0) ? e : o;
  }
  function Cs(t, e) {
    return (t.pendingLanes & ~(t.suspendedLanes & ~t.pingedLanes) & e) === 0;
  }
  function Fh(t, e) {
    (e & 8) !== 0 && (e |= e & 32);
    var n = t.entangledLanes;
    if (n !== 0)
      for (t = t.entanglements, n &= e; 0 < n; ) {
        var s = 31 - Ve(n), o = 1 << s;
        e |= t[s], n &= ~o;
      }
    return e;
  }
  function Hb(t, e) {
    switch (t) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return e + 250;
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
        return e + 5e3;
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
  function Wh() {
    var t = er;
    return er <<= 1, (er & 62914560) === 0 && (er = 4194304), t;
  }
  function xc(t) {
    for (var e = [], n = 0; 31 > n; n++) e.push(t);
    return e;
  }
  function zs(t, e) {
    t.pendingLanes |= e, e !== 268435456 && (t.suspendedLanes = 0, t.pingedLanes = 0, t.warmLanes = 0);
  }
  function qb(t, e, n, s, o, c) {
    var p = t.pendingLanes;
    t.pendingLanes = n, t.suspendedLanes = 0, t.pingedLanes = 0, t.warmLanes = 0, t.expiredLanes &= n, t.entangledLanes &= n, t.errorRecoveryDisabledLanes &= n, t.shellSuspendCounter = 0;
    var b = t.entanglements, S = t.expirationTimes, M = t.hiddenUpdates;
    for (n = p & ~n; 0 < n; ) {
      var R = 31 - Ve(n), B = 1 << R;
      b[R] = 0, S[R] = -1;
      var E = M[R];
      if (E !== null)
        for (M[R] = null, R = 0; R < E.length; R++) {
          var D = E[R];
          D !== null && (D.lane &= -536870913);
        }
      n &= ~B;
    }
    s !== 0 && Ih(t, s, 0), c !== 0 && o === 0 && t.tag !== 0 && (t.suspendedLanes |= c & ~(p & ~e));
  }
  function Ih(t, e, n) {
    t.pendingLanes |= e, t.suspendedLanes &= ~e;
    var s = 31 - Ve(e);
    t.entangledLanes |= e, t.entanglements[s] = t.entanglements[s] | 1073741824 | n & 261930;
  }
  function tm(t, e) {
    var n = t.entangledLanes |= e;
    for (t = t.entanglements; n; ) {
      var s = 31 - Ve(n), o = 1 << s;
      o & e | t[s] & e && (t[s] |= e), n &= ~o;
    }
  }
  function em(t, e) {
    var n = e & -e;
    return n = (n & 42) !== 0 ? 1 : bc(n), (n & (t.suspendedLanes | e)) !== 0 ? 0 : n;
  }
  function bc(t) {
    switch (t) {
      case 2:
        t = 1;
        break;
      case 8:
        t = 4;
        break;
      case 32:
        t = 16;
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
        t = 128;
        break;
      case 268435456:
        t = 134217728;
        break;
      default:
        t = 0;
    }
    return t;
  }
  function wc(t) {
    return t &= -t, 2 < t ? 8 < t ? (t & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function nm() {
    var t = ft.p;
    return t !== 0 ? t : (t = window.event, t === void 0 ? 32 : cv(t.type));
  }
  function am(t, e) {
    var n = ft.p;
    try {
      return ft.p = t, e();
    } finally {
      ft.p = n;
    }
  }
  var Yn = Math.random().toString(36).slice(2), de = "__reactFiber$" + Yn, ke = "__reactProps$" + Yn, Si = "__reactContainer$" + Yn, im = "__reactEvents$" + Yn, Yb = "__reactListeners$" + Yn, Gb = "__reactHandles$" + Yn, sm = "__reactResources$" + Yn, Os = "__reactMarker$" + Yn, ar = "__reactLoad$" + Yn;
  function ir(t) {
    delete t[de], delete t[ke], delete t[Yb], delete t[Gb];
  }
  function Xa(t) {
    var e;
    if (e = t[de]) return e;
    for (var n = t.parentNode; n; ) {
      if (e = n[Si] || n[de]) {
        if (n = e.alternate, e.child !== null || n !== null && n.child !== null)
          for (t = Gg(t); t !== null; ) {
            if (n = t[de]) return n;
            t = Gg(t);
          }
        return e;
      }
      t = n, n = t.parentNode;
    }
    return null;
  }
  function Ti(t) {
    if (t = t[de] || t[Si]) {
      var e = t.tag;
      if (e === 5 || e === 6 || e === 13 || e === 31 || e === 26 || e === 27 || e === 3)
        return t;
    }
    return null;
  }
  function Ds(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t.stateNode;
    throw Error(r(33));
  }
  function ji(t) {
    var e = t[sm];
    return e || (e = t[sm] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), e;
  }
  function le(t) {
    t[Os] = !0;
  }
  function lm(t) {
    t[ar] = void 0;
  }
  var rm = /* @__PURE__ */ new Set(), om = {};
  function $a(t, e) {
    Ni(t, e), Ni(t + "Capture", e);
  }
  function Ni(t, e) {
    for (om[t] = e, t = 0; t < e.length; t++)
      rm.add(e[t]);
  }
  var Xb = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), cm = {}, um = {};
  function $b(t) {
    return gc.call(um, t) ? !0 : gc.call(cm, t) ? !1 : Xb.test(t) ? um[t] = !0 : (cm[t] = !0, !1);
  }
  var Et = !1;
  function fm() {
    var t = Et;
    return Et = !1, t;
  }
  function sr(t, e, n) {
    if ($b(e))
      if (n === null) t.removeAttribute(e);
      else {
        switch (typeof n) {
          case "undefined":
          case "function":
          case "symbol":
            t.removeAttribute(e);
            return;
          case "boolean":
            var s = e.toLowerCase().slice(0, 5);
            if (s !== "data-" && s !== "aria-") {
              t.removeAttribute(e);
              return;
            }
        }
        t.setAttribute(e, n);
      }
  }
  function lr(t, e, n) {
    if (n === null) t.removeAttribute(e);
    else {
      switch (typeof n) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          t.removeAttribute(e);
          return;
      }
      t.setAttribute(e, n);
    }
  }
  function Gn(t, e, n, s) {
    if (s === null) t.removeAttribute(n);
    else {
      switch (typeof s) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          t.removeAttribute(n);
          return;
      }
      t.setAttributeNS(e, n, s);
    }
  }
  function Le(t) {
    switch (typeof t) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return t;
      case "object":
        return t;
      default:
        return "";
    }
  }
  function dm(t) {
    var e = t.type;
    return (t = t.nodeName) && t.toLowerCase() === "input" && (e === "checkbox" || e === "radio");
  }
  function Zb(t, e, n) {
    var s = Object.getOwnPropertyDescriptor(
      t.constructor.prototype,
      e
    );
    if (!t.hasOwnProperty(e) && typeof s < "u" && typeof s.get == "function" && typeof s.set == "function") {
      var o = s.get, c = s.set;
      return Object.defineProperty(t, e, {
        configurable: !0,
        get: function() {
          return o.call(this);
        },
        set: function(p) {
          n = "" + p, c.call(this, p);
        }
      }), Object.defineProperty(t, e, {
        enumerable: s.enumerable
      }), {
        getValue: function() {
          return n;
        },
        setValue: function(p) {
          n = "" + p;
        },
        stopTracking: function() {
          t._valueTracker = null, delete t[e];
        }
      };
    }
  }
  function Sc(t) {
    if (!t._valueTracker) {
      var e = dm(t) ? "checked" : "value";
      t._valueTracker = Zb(
        t,
        e,
        "" + t[e]
      );
    }
  }
  function hm(t) {
    if (!t) return !1;
    var e = t._valueTracker;
    if (!e) return !0;
    var n = e.getValue(), s = "";
    return t && (s = dm(t) ? t.checked ? "true" : "false" : t.value), t = s, t !== n ? (e.setValue(t), !0) : !1;
  }
  var Kb = /[\n"\\]/g;
  function Ze(t) {
    return t.replace(
      Kb,
      function(e) {
        return "\\" + e.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function Tc(t, e, n, s, o, c, p, b) {
    t.name = "", p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" ? t.type = p : t.removeAttribute("type"), e != null ? p === "number" ? (e === 0 && t.value === "" || t.value != e) && (t.value = "" + Le(e)) : t.value !== "" + Le(e) && (t.value = "" + Le(e)) : p !== "submit" && p !== "reset" || t.removeAttribute("value"), e != null ? p === "number" && t.value == e ? jc(t, Le(t.value)) : jc(t, Le(e)) : n != null ? jc(t, Le(n)) : s != null && t.removeAttribute("value"), o == null && c != null && (t.defaultChecked = !!c), o != null && (t.checked = o && typeof o != "function" && typeof o != "symbol"), b != null && typeof b != "function" && typeof b != "symbol" && typeof b != "boolean" ? t.name = "" + Le(b) : t.removeAttribute("name");
  }
  function mm(t, e, n, s, o, c, p, b) {
    if (c != null && typeof c != "function" && typeof c != "symbol" && typeof c != "boolean" && (t.type = c), e != null || n != null) {
      if (!(c !== "submit" && c !== "reset" || e != null)) {
        Sc(t);
        return;
      }
      n = n != null ? "" + Le(n) : "", e = e != null ? "" + Le(e) : n, b || e === t.value || (t.value = e), t.defaultValue = e;
    }
    s = s ?? o, s = typeof s != "function" && typeof s != "symbol" && !!s, t.checked = b ? t.checked : !!s, t.defaultChecked = !!s, p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" && (t.name = p), Sc(t);
  }
  function jc(t, e) {
    t.defaultValue !== "" + e && (t.defaultValue = "" + e);
  }
  function ki(t, e, n, s) {
    if (t = t.options, e) {
      e = {};
      for (var o = 0; o < n.length; o++)
        e["$" + n[o]] = !0;
      for (n = 0; n < t.length; n++)
        o = e.hasOwnProperty("$" + t[n].value), t[n].selected !== o && (t[n].selected = o), o && s && (t[n].defaultSelected = !0);
    } else {
      for (n = "" + Le(n), e = null, o = 0; o < t.length; o++) {
        if (t[o].value === n) {
          t[o].selected = !0, s && (t[o].defaultSelected = !0);
          return;
        }
        e !== null || t[o].disabled || (e = t[o]);
      }
      e !== null && (e.selected = !0);
    }
  }
  function pm(t, e, n) {
    if (e != null && (e = "" + Le(e), e !== t.value && (t.value = e), n == null)) {
      t.defaultValue !== e && (t.defaultValue = e);
      return;
    }
    t.defaultValue = n != null ? "" + Le(n) : "";
  }
  function gm(t, e, n, s) {
    if (e == null) {
      if (s != null) {
        if (n != null) throw Error(r(92));
        if (_t(s)) {
          if (1 < s.length) throw Error(r(93));
          s = s[0];
        }
        n = s;
      }
      n == null && (n = ""), e = n;
    }
    n = Le(e), t.defaultValue = n, s = t.textContent, s === n && s !== "" && s !== null && (t.value = s), Sc(t);
  }
  function Ai(t, e) {
    if (e) {
      var n = t.firstChild;
      if (n && n === t.lastChild && n.nodeType === 3) {
        n.nodeValue = e;
        return;
      }
    }
    t.textContent = e;
  }
  var Qb = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function vm(t, e, n) {
    var s = e.indexOf("--") === 0;
    n == null || typeof n == "boolean" || n === "" ? s ? t.setProperty(e, "") : e === "float" ? t.cssFloat = "" : t[e] = "" : s ? t.setProperty(e, n) : typeof n != "number" || n === 0 || Qb.has(e) ? e === "float" ? t.cssFloat = n : t[e] = ("" + n).trim() : t[e] = n + "px";
  }
  function ym(t, e, n) {
    if (e != null && typeof e != "object")
      throw Error(r(62));
    if (t = t.style, n != null) {
      for (var s in n)
        !n.hasOwnProperty(s) || e != null && e.hasOwnProperty(s) || (s.indexOf("--") === 0 ? t.setProperty(s, "") : s === "float" ? t.cssFloat = "" : t[s] = "", Et = !0);
      for (var o in e)
        s = e[o], e.hasOwnProperty(o) && n[o] !== s && (vm(t, o, s), Et = !0);
    } else
      for (var c in e)
        e.hasOwnProperty(c) && vm(t, c, e[c]);
  }
  function Nc(t) {
    if (t.indexOf("-") === -1) return !1;
    switch (t) {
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
  var Pb = /* @__PURE__ */ new Map([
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
  ]), Jb = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function rr(t) {
    return Jb.test("" + t) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : t;
  }
  function kn() {
  }
  var kc = null;
  function Ac(t) {
    return t = t.target || t.srcElement || window, t.correspondingUseElement && (t = t.correspondingUseElement), t.nodeType === 3 ? t.parentNode : t;
  }
  var Ei = null, _i = null;
  function xm(t) {
    var e = Ti(t);
    if (e && (t = e.stateNode)) {
      var n = t[ke] || null;
      t: switch (t = e.stateNode, e.type) {
        case "input":
          if (Tc(
            t,
            n.value,
            n.defaultValue,
            n.defaultValue,
            n.checked,
            n.defaultChecked,
            n.type,
            n.name
          ), e = n.name, n.type === "radio" && e != null) {
            for (n = t; n.parentNode; ) n = n.parentNode;
            for (n = n.querySelectorAll(
              'input[name="' + Ze(
                "" + e
              ) + '"][type="radio"]'
            ), e = 0; e < n.length; e++) {
              var s = n[e];
              if (s !== t && s.form === t.form) {
                var o = s[ke] || null;
                if (!o) throw Error(r(90));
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
            for (e = 0; e < n.length; e++)
              s = n[e], s.form === t.form && hm(s);
          }
          break t;
        case "textarea":
          pm(t, n.value, n.defaultValue);
          break t;
        case "select":
          e = n.value, e != null && ki(t, !!n.multiple, e, !1);
      }
    }
  }
  var Ec = !1;
  function bm(t, e, n) {
    if (Ec) return t(e, n);
    Ec = !0;
    try {
      var s = t(e);
      return s;
    } finally {
      if (Ec = !1, (Ei !== null || _i !== null) && (ro(), Ei && (e = Ei, t = _i, _i = Ei = null, xm(e), t)))
        for (e = 0; e < t.length; e++) xm(t[e]);
    }
  }
  function Rs(t, e) {
    var n = t.stateNode;
    if (n === null) return null;
    var s = n[ke] || null;
    if (s === null) return null;
    n = s[e];
    t: switch (e) {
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
        (s = !s.disabled) || (t = t.type, s = !(t === "button" || t === "input" || t === "select" || t === "textarea")), t = !s;
        break t;
      default:
        t = !1;
    }
    if (t) return null;
    if (n && typeof n != "function")
      throw Error(
        r(231, e, typeof n)
      );
    return n;
  }
  var Xn = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), _c = !1;
  if (Xn)
    try {
      var Vs = {};
      Object.defineProperty(Vs, "passive", {
        get: function() {
          _c = !0;
        }
      }), window.addEventListener("test", Vs, Vs), window.removeEventListener("test", Vs, Vs);
    } catch {
      _c = !1;
    }
  var ua = null, Mc = null, or = null;
  function wm() {
    if (or) return or;
    var t, e = Mc, n = e.length, s, o = "value" in ua ? ua.value : ua.textContent, c = o.length;
    for (t = 0; t < n && e[t] === o[t]; t++) ;
    var p = n - t;
    for (s = 1; s <= p && e[n - s] === o[c - s]; s++) ;
    return or = o.slice(t, 1 < s ? 1 - s : void 0);
  }
  function cr(t) {
    var e = t.keyCode;
    return "charCode" in t ? (t = t.charCode, t === 0 && e === 13 && (t = 13)) : t = e, t === 10 && (t = 13), 32 <= t || t === 13 ? t : 0;
  }
  function ur() {
    return !0;
  }
  function Sm() {
    return !1;
  }
  function be(t) {
    function e(n, s, o, c, p) {
      this._reactName = n, this._targetInst = o, this.type = s, this.nativeEvent = c, this.target = p, this.currentTarget = null;
      for (var b in t)
        t.hasOwnProperty(b) && (n = t[b], this[b] = n ? n(c) : c[b]);
      return this.isDefaultPrevented = (c.defaultPrevented != null ? c.defaultPrevented : c.returnValue === !1) ? ur : Sm, this.isPropagationStopped = Sm, this;
    }
    return Q(e.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var n = this.nativeEvent;
        n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = ur);
      },
      stopPropagation: function() {
        var n = this.nativeEvent;
        n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = ur);
      },
      persist: function() {
      },
      isPersistent: ur
    }), e;
  }
  var fa = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(t) {
      return t.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, fr = be(fa), Ls = Q({}, fa, { view: 0, detail: 0 }), Fb = be(Ls), Cc, zc, Us, dr = Q({}, Ls, {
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
    getModifierState: Dc,
    button: 0,
    buttons: 0,
    relatedTarget: function(t) {
      return t.relatedTarget === void 0 ? t.fromElement === t.srcElement ? t.toElement : t.fromElement : t.relatedTarget;
    },
    movementX: function(t) {
      return "movementX" in t ? t.movementX : (t !== Us && (Us && t.type === "mousemove" ? (Cc = t.screenX - Us.screenX, zc = t.screenY - Us.screenY) : zc = Cc = 0, Us = t), Cc);
    },
    movementY: function(t) {
      return "movementY" in t ? t.movementY : zc;
    }
  }), Tm = be(dr), Wb = Q({}, dr, { dataTransfer: 0 }), Ib = be(Wb), tw = Q({}, Ls, { relatedTarget: 0 }), Oc = be(tw), ew = Q({}, fa, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), nw = be(ew), aw = Q({}, fa, {
    clipboardData: function(t) {
      return "clipboardData" in t ? t.clipboardData : window.clipboardData;
    }
  }), iw = be(aw), sw = Q({}, fa, { data: 0 }), jm = be(sw), lw = {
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
  }, rw = {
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
  }, ow = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function cw(t) {
    var e = this.nativeEvent;
    return e.getModifierState ? e.getModifierState(t) : (t = ow[t]) ? !!e[t] : !1;
  }
  function Dc() {
    return cw;
  }
  var uw = Q({}, Ls, {
    key: function(t) {
      if (t.key) {
        var e = lw[t.key] || t.key;
        if (e !== "Unidentified") return e;
      }
      return t.type === "keypress" ? (t = cr(t), t === 13 ? "Enter" : String.fromCharCode(t)) : t.type === "keydown" || t.type === "keyup" ? rw[t.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: Dc,
    charCode: function(t) {
      return t.type === "keypress" ? cr(t) : 0;
    },
    keyCode: function(t) {
      return t.type === "keydown" || t.type === "keyup" ? t.keyCode : 0;
    },
    which: function(t) {
      return t.type === "keypress" ? cr(t) : t.type === "keydown" || t.type === "keyup" ? t.keyCode : 0;
    }
  }), fw = be(uw), dw = Q({}, dr, {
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
  }), Nm = be(dw), hw = Q({}, fa, { submitter: 0 }), mw = be(hw), pw = Q({}, Ls, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: Dc
  }), gw = be(pw), vw = Q({}, fa, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), yw = be(vw), xw = Q({}, dr, {
    deltaX: function(t) {
      return "deltaX" in t ? t.deltaX : "wheelDeltaX" in t ? -t.wheelDeltaX : 0;
    },
    deltaY: function(t) {
      return "deltaY" in t ? t.deltaY : "wheelDeltaY" in t ? -t.wheelDeltaY : "wheelDelta" in t ? -t.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), bw = be(xw), ww = Q({}, fa, {
    newState: 0,
    oldState: 0,
    source: 0
  }), Sw = be(ww), Tw = [9, 13, 27, 32], Rc = Xn && "CompositionEvent" in window, Bs = null;
  Xn && "documentMode" in document && (Bs = document.documentMode);
  var jw = Xn && "TextEvent" in window && !Bs, km = Xn && (!Rc || Bs && 8 < Bs && 11 >= Bs), Am = " ", Em = !1;
  function _m(t, e) {
    switch (t) {
      case "keyup":
        return Tw.indexOf(e.keyCode) !== -1;
      case "keydown":
        return e.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function Mm(t) {
    return t = t.detail, typeof t == "object" && "data" in t ? t.data : null;
  }
  var Mi = !1;
  function Nw(t, e) {
    switch (t) {
      case "compositionend":
        return Mm(e);
      case "keypress":
        return e.which !== 32 ? null : (Em = !0, Am);
      case "textInput":
        return t = e.data, t === Am && Em ? null : t;
      default:
        return null;
    }
  }
  function kw(t, e) {
    if (Mi)
      return t === "compositionend" || !Rc && _m(t, e) ? (t = wm(), or = Mc = ua = null, Mi = !1, t) : null;
    switch (t) {
      case "paste":
        return null;
      case "keypress":
        if (!(e.ctrlKey || e.altKey || e.metaKey) || e.ctrlKey && e.altKey) {
          if (e.char && 1 < e.char.length)
            return e.char;
          if (e.which) return String.fromCharCode(e.which);
        }
        return null;
      case "compositionend":
        return km && e.locale !== "ko" ? null : e.data;
      default:
        return null;
    }
  }
  var Aw = {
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
  function Cm(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return e === "input" ? !!Aw[t.type] : e === "textarea";
  }
  function zm(t, e, n, s) {
    Ei ? _i ? _i.push(s) : _i = [s] : Ei = s, e = mo(e, "onChange"), 0 < e.length && (n = new fr(
      "onChange",
      "change",
      null,
      n,
      s
    ), t.push({ event: n, listeners: e }));
  }
  var Hs = null, qs = null;
  function Ew(t) {
    xg(t, 0);
  }
  function hr(t) {
    var e = Ds(t);
    if (hm(e)) return t;
  }
  function Om(t, e) {
    if (t === "change") return e;
  }
  var Dm = !1;
  if (Xn) {
    var Vc;
    if (Xn) {
      var Lc = "oninput" in document;
      if (!Lc) {
        var Rm = document.createElement("div");
        Rm.setAttribute("oninput", "return;"), Lc = typeof Rm.oninput == "function";
      }
      Vc = Lc;
    } else Vc = !1;
    Dm = Vc && (!document.documentMode || 9 < document.documentMode);
  }
  function Vm() {
    Hs && (Hs.detachEvent("onpropertychange", Lm), qs = Hs = null);
  }
  function Lm(t) {
    if (t.propertyName === "value" && hr(qs)) {
      var e = [];
      zm(
        e,
        qs,
        t,
        Ac(t)
      ), bm(Ew, e);
    }
  }
  function _w(t, e, n) {
    t === "focusin" ? (Vm(), Hs = e, qs = n, Hs.attachEvent("onpropertychange", Lm)) : t === "focusout" && Vm();
  }
  function Mw(t) {
    if (t === "selectionchange" || t === "keyup" || t === "keydown")
      return hr(qs);
  }
  function Cw(t, e) {
    if (t === "click") return hr(e);
  }
  function zw(t, e) {
    if (t === "input" || t === "change")
      return hr(e);
  }
  function Ow(t, e) {
    return t === e && (t !== 0 || 1 / t === 1 / e) || t !== t && e !== e;
  }
  var Ue = typeof Object.is == "function" ? Object.is : Ow;
  function Ys(t, e) {
    if (Ue(t, e)) return !0;
    if (typeof t != "object" || t === null || typeof e != "object" || e === null)
      return !1;
    var n = Object.keys(t), s = Object.keys(e);
    if (n.length !== s.length) return !1;
    for (s = 0; s < n.length; s++) {
      var o = n[s];
      if (!gc.call(e, o) || !Ue(t[o], e[o]))
        return !1;
    }
    return !0;
  }
  function Uc(t) {
    if (t = t || (typeof document < "u" ? document : void 0), typeof t > "u") return null;
    try {
      return t.activeElement || t.body;
    } catch {
      return t.body;
    }
  }
  function Um(t) {
    for (; t && t.firstChild; ) t = t.firstChild;
    return t;
  }
  function Bm(t, e) {
    var n = Um(t);
    t = 0;
    for (var s; n; ) {
      if (n.nodeType === 3) {
        if (s = t + n.textContent.length, t <= e && s >= e)
          return { node: n, offset: e - t };
        t = s;
      }
      t: {
        for (; n; ) {
          if (n.nextSibling) {
            n = n.nextSibling;
            break t;
          }
          n = n.parentNode;
        }
        n = void 0;
      }
      n = Um(n);
    }
  }
  function Hm(t, e) {
    return t && e ? t === e ? !0 : t && t.nodeType === 3 ? !1 : e && e.nodeType === 3 ? Hm(t, e.parentNode) : "contains" in t ? t.contains(e) : t.compareDocumentPosition ? !!(t.compareDocumentPosition(e) & 16) : !1 : !1;
  }
  function qm(t) {
    t = t != null && t.ownerDocument != null && t.ownerDocument.defaultView != null ? t.ownerDocument.defaultView : window;
    for (var e = Uc(t.document); e instanceof t.HTMLIFrameElement; ) {
      try {
        var n = typeof e.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) t = e.contentWindow;
      else break;
      e = Uc(t.document);
    }
    return e;
  }
  function Bc(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return e && (e === "input" && (t.type === "text" || t.type === "search" || t.type === "tel" || t.type === "url" || t.type === "password") || e === "textarea" || t.contentEditable === "true");
  }
  var Dw = Xn && "documentMode" in document && 11 >= document.documentMode, Ci = null, Hc = null, Gs = null, qc = !1;
  function Ym(t, e, n) {
    var s = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    qc || Ci == null || Ci !== Uc(s) || (s = Ci, "selectionStart" in s && Bc(s) ? s = { start: s.selectionStart, end: s.selectionEnd } : (s = (s.ownerDocument && s.ownerDocument.defaultView || window).getSelection(), s = {
      anchorNode: s.anchorNode,
      anchorOffset: s.anchorOffset,
      focusNode: s.focusNode,
      focusOffset: s.focusOffset
    }), Gs && Ys(Gs, s) || (Gs = s, s = mo(Hc, "onSelect"), 0 < s.length && (e = new fr(
      "onSelect",
      "select",
      null,
      e,
      n
    ), t.push({ event: e, listeners: s }), e.target = Ci)));
  }
  function Za(t, e) {
    var n = {};
    return n[t.toLowerCase()] = e.toLowerCase(), n["Webkit" + t] = "webkit" + e, n["Moz" + t] = "moz" + e, n;
  }
  var zi = {
    animationend: Za("Animation", "AnimationEnd"),
    animationiteration: Za("Animation", "AnimationIteration"),
    animationstart: Za("Animation", "AnimationStart"),
    transitionrun: Za("Transition", "TransitionRun"),
    transitionstart: Za("Transition", "TransitionStart"),
    transitioncancel: Za("Transition", "TransitionCancel"),
    transitionend: Za("Transition", "TransitionEnd")
  }, Yc = {}, Gm = {};
  Xn && (Gm = document.createElement("div").style, "AnimationEvent" in window || (delete zi.animationend.animation, delete zi.animationiteration.animation, delete zi.animationstart.animation), "TransitionEvent" in window || delete zi.transitionend.transition);
  function Ka(t) {
    if (Yc[t]) return Yc[t];
    if (!zi[t]) return t;
    var e = zi[t], n;
    for (n in e)
      if (e.hasOwnProperty(n) && n in Gm)
        return Yc[t] = e[n];
    return t;
  }
  var Xm = Ka("animationend"), $m = Ka("animationiteration"), Zm = Ka("animationstart"), Rw = Ka("transitionrun"), Vw = Ka("transitionstart"), Lw = Ka("transitioncancel"), Km = Ka("transitionend"), Qm = /* @__PURE__ */ new Map(), Gc = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  Gc.push("scrollEnd");
  function rn(t, e) {
    Qm.set(t, e), $a(e, [t]);
  }
  var Uw = 0;
  function $n(t, e) {
    if (t.name != null && t.name !== "auto") return t.name;
    if (e.autoName !== null) return e.autoName;
    t = fn.identifierPrefix;
    var n = Uw++;
    return t = "_" + t + "t_" + n.toString(32) + "_", e.autoName = t;
  }
  function Pm(t) {
    if (t == null || typeof t == "string")
      return t;
    var e = null, n = Wi;
    if (n !== null)
      for (var s = 0; s < n.length; s++) {
        var o = t[n[s]];
        if (o != null) {
          if (o === "none") return "none";
          e = e == null ? o : e + (" " + o);
        }
      }
    return e ?? t.default;
  }
  function Zn(t, e) {
    return t = Pm(t), e = Pm(e), e == null ? t === "auto" ? null : t : e === "auto" ? null : e;
  }
  var mr = typeof reportError == "function" ? reportError : function(t) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var e = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof t == "object" && t !== null && typeof t.message == "string" ? String(t.message) : String(t),
        error: t
      });
      if (!window.dispatchEvent(e)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", t);
      return;
    }
    console.error(t);
  }, Ke = [], Oi = 0, Xc = 0;
  function pr() {
    for (var t = Oi, e = Xc = Oi = 0; e < t; ) {
      var n = Ke[e];
      Ke[e++] = null;
      var s = Ke[e];
      Ke[e++] = null;
      var o = Ke[e];
      Ke[e++] = null;
      var c = Ke[e];
      if (Ke[e++] = null, s !== null && o !== null) {
        var p = s.pending;
        p === null ? o.next = o : (o.next = p.next, p.next = o), s.pending = o;
      }
      c !== 0 && Jm(n, o, c);
    }
  }
  function gr(t, e, n, s) {
    Ke[Oi++] = t, Ke[Oi++] = e, Ke[Oi++] = n, Ke[Oi++] = s, Xc |= s, t.lanes |= s, t = t.alternate, t !== null && (t.lanes |= s);
  }
  function $c(t, e, n, s) {
    return gr(t, e, n, s), vr(t);
  }
  function Qa(t, e) {
    return gr(t, null, null, e), vr(t);
  }
  function Jm(t, e, n) {
    t.lanes |= n;
    var s = t.alternate;
    s !== null && (s.lanes |= n);
    for (var o = !1, c = t.return; c !== null; )
      c.childLanes |= n, s = c.alternate, s !== null && (s.childLanes |= n), c.tag === 22 && (t = c.stateNode, t === null || t._visibility & 1 || (o = !0)), t = c, c = c.return;
    return t.tag === 3 ? (c = t.stateNode, o && e !== null && (o = 31 - Ve(n), t = c.hiddenUpdates, s = t[o], s === null ? t[o] = [e] : s.push(e), e.lane = n | 536870912), c) : null;
  }
  function vr(t) {
    if (50 < fl)
      throw fl = 0, lo = null, Error(r(185));
    for (var e = t.return; e !== null; )
      t = e, e = t.return;
    return t.tag === 3 ? t.stateNode : null;
  }
  var Di = {};
  function Bw(t, e, n, s) {
    this.tag = t, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = e, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = s, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Ae(t, e, n, s) {
    return new Bw(t, e, n, s);
  }
  function Zc(t) {
    return t = t.prototype, !(!t || !t.isReactComponent);
  }
  function Kn(t, e) {
    var n = t.alternate;
    return n === null ? (n = Ae(
      t.tag,
      e,
      t.key,
      t.mode
    ), n.elementType = t.elementType, n.type = t.type, n.stateNode = t.stateNode, n.alternate = t, t.alternate = n) : (n.pendingProps = e, n.type = t.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = t.flags & 1206910976, n.childLanes = t.childLanes, n.lanes = t.lanes, n.child = t.child, n.memoizedProps = t.memoizedProps, n.memoizedState = t.memoizedState, n.updateQueue = t.updateQueue, e = t.dependencies, n.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }, n.sibling = t.sibling, n.index = t.index, n.ref = t.ref, n.refCleanup = t.refCleanup, n;
  }
  function Fm(t, e) {
    t.flags &= 1206910978;
    var n = t.alternate;
    return n === null ? (t.childLanes = 0, t.lanes = e, t.child = null, t.subtreeFlags = 0, t.memoizedProps = null, t.memoizedState = null, t.updateQueue = null, t.dependencies = null, t.stateNode = null) : (t.childLanes = n.childLanes, t.lanes = n.lanes, t.child = n.child, t.subtreeFlags = 0, t.deletions = null, t.memoizedProps = n.memoizedProps, t.memoizedState = n.memoizedState, t.updateQueue = n.updateQueue, t.type = n.type, e = n.dependencies, t.dependencies = e === null ? null : {
      lanes: e.lanes,
      firstContext: e.firstContext
    }), t;
  }
  function yr(t, e, n, s, o, c) {
    var p = 0;
    if (s = t, typeof s == "function") Zc(s) && (p = 1);
    else if (typeof s == "string")
      p = hS(
        t,
        n,
        Nn.current
      ) ? 26 : t === "html" || t === "head" || t === "body" ? 27 : 5;
    else
      t: switch (s) {
        case Ft:
          return t = Ae(31, n, e, o), t.elementType = Ft, t.lanes = c, t;
        case rt:
          return Pa(n.children, o, c, e);
        case Z:
          p = 8, o |= 24;
          break;
        case Lt:
          return t = Ae(12, n, e, o | 2), t.elementType = Lt, t.lanes = c, t;
        case ot:
          return t = Ae(13, n, e, o), t.elementType = ot, t.lanes = c, t;
        case W:
          return t = Ae(19, n, e, o), t.elementType = W, t.lanes = c, t;
        case Oe:
        case N:
          return t = o | 32, t = Ae(30, n, e, t), t.elementType = N, t.lanes = c, t.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, t;
        default:
          if (typeof s == "object" && s !== null)
            switch (s.$$typeof) {
              case Ct:
                p = 10;
                break t;
              case Gt:
                p = 9;
                break t;
              case X:
                p = 11;
                break t;
              case mt:
                p = 14;
                break t;
              case yt:
                p = 16, s = null;
                break t;
            }
          p = 29, n = Error(
            r(130, t === null ? "null" : typeof t, "")
          ), s = null;
      }
    return e = Ae(p, n, e, o), e.elementType = t, e.type = s, e.lanes = c, e;
  }
  function Pa(t, e, n, s) {
    return t = Ae(7, t, s, e), t.lanes = n, t;
  }
  function Kc(t, e, n) {
    return t = Ae(6, t, null, e), t.lanes = n, t;
  }
  function Wm(t) {
    var e = Ae(18, null, null, 0);
    return e.stateNode = t, e;
  }
  function Qc(t, e, n) {
    return e = Ae(
      4,
      t.children !== null ? t.children : [],
      t.key,
      e
    ), e.lanes = n, e.stateNode = {
      containerInfo: t.containerInfo,
      pendingChildren: null,
      implementation: t.implementation
    }, e;
  }
  var Im = /* @__PURE__ */ new WeakMap();
  function Qe(t, e) {
    if (typeof t == "object" && t !== null) {
      var n = Im.get(t);
      return n !== void 0 ? n : (e = {
        value: t,
        source: e,
        stack: Kh(e)
      }, Im.set(t, e), e);
    }
    return {
      value: t,
      source: e,
      stack: Kh(e)
    };
  }
  var Ri = [], Vi = 0, xr = null, Xs = 0, Pe = [], Je = 0, da = null, An = 1, En = "";
  function Qn(t, e) {
    Ri[Vi++] = Xs, Ri[Vi++] = xr, xr = t, Xs = e;
  }
  function tp(t, e, n) {
    Pe[Je++] = An, Pe[Je++] = En, Pe[Je++] = da, da = t;
    var s = An;
    t = En;
    var o = 32 - Ve(s) - 1;
    s &= ~(1 << o), n += 1;
    var c = 32 - Ve(e) + o;
    if (30 < c) {
      var p = o - o % 5;
      c = (s & (1 << p) - 1).toString(32), s >>= p, o -= p, An = 1 << 32 - Ve(e) + o | n << o | s, En = c + t;
    } else
      An = 1 << c | n << o | s, En = t;
  }
  function br(t) {
    t.return !== null && (Qn(t, 1), tp(t, 1, 0));
  }
  function Pc(t) {
    for (; t === xr; )
      xr = Ri[--Vi], Ri[Vi] = null, Xs = Ri[--Vi], Ri[Vi] = null;
    for (; t === da; )
      da = Pe[--Je], Pe[Je] = null, En = Pe[--Je], Pe[Je] = null, An = Pe[--Je], Pe[Je] = null;
  }
  function ep(t, e) {
    Pe[Je++] = An, Pe[Je++] = En, Pe[Je++] = da, An = e.id, En = e.overflow, da = t;
  }
  var re = null, qt = null, xt = !1, ha = null, Fe = !1, Jc = Error(r(519));
  function ma(t) {
    var e = Error(
      r(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw $s(Qe(e, t)), Jc;
  }
  function np(t) {
    var e = t.stateNode, n = t.type, s = t.memoizedProps;
    switch (e[de] = t, e[ke] = s, n) {
      case "dialog":
        wt("cancel", e), wt("close", e);
        break;
      case "iframe":
      case "object":
      case "embed":
        wt("load", e);
        break;
      case "video":
      case "audio":
        for (n = 0; n < hl.length; n++)
          wt(hl[n], e);
        break;
      case "source":
        wt("error", e);
        break;
      case "img":
      case "image":
      case "link":
        wt("error", e), wt("load", e);
        break;
      case "details":
        wt("toggle", e);
        break;
      case "input":
        wt("invalid", e), mm(
          e,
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
        wt("invalid", e);
        break;
      case "textarea":
        wt("invalid", e), gm(e, s.value, s.defaultValue, s.children);
    }
    n = s.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || e.textContent === "" + n || s.suppressHydrationWarning === !0 || Tg(e.textContent, n) ? (s.popover != null && (wt("beforetoggle", e), wt("toggle", e)), s.onScroll != null && wt("scroll", e), s.onScrollEnd != null && wt("scrollend", e), s.onClick != null && (e.onclick = kn), e = !0) : e = !1, e || ma(t, !0);
  }
  function wr(t) {
    for (re = t.return; re; )
      switch (re.tag) {
        case 5:
        case 31:
        case 13:
          Fe = !1;
          return;
        case 27:
        case 3:
          Fe = !0;
          return;
        default:
          re = re.return;
      }
  }
  function Li(t) {
    if (t !== re) return !1;
    if (!xt) return wr(t), xt = !0, !1;
    var e = t.tag, n;
    if ((n = e !== 3 && e !== 27) && ((n = e === 5) && (n = t.type, n = !(n !== "form" && n !== "button") || Af(t.type, t.memoizedProps)), n = !n), n && qt && ma(t), wr(t), e === 13) {
      if (t = t.memoizedState, t = t !== null ? t.dehydrated : null, !t) throw Error(r(317));
      qt = Yg(t);
    } else if (e === 31) {
      if (t = t.memoizedState, t = t !== null ? t.dehydrated : null, !t) throw Error(r(317));
      qt = Yg(t);
    } else
      e === 27 ? (e = qt, Ma(t.type) ? (t = Vf, Vf = null, qt = t) : qt = e) : qt = re ? Ie(t.stateNode.nextSibling) : null;
    return !0;
  }
  function Ja() {
    qt = re = null, xt = !1;
  }
  function Fc() {
    var t = ha;
    return t !== null && (Me === null ? Me = t : Me.push.apply(
      Me,
      t
    ), ha = null), t;
  }
  function $s(t) {
    ha === null ? ha = [t] : ha.push(t);
  }
  var Wc = jn(null), Fa = null, Pn = null;
  function pa(t, e, n) {
    Ht(Wc, e._currentValue), e._currentValue = n;
  }
  function Jn(t) {
    t._currentValue = Wc.current, fe(Wc);
  }
  function Sr(t, e, n) {
    for (; t !== null; ) {
      var s = t.alternate;
      if ((t.childLanes & e) !== e ? (t.childLanes |= e, s !== null && (s.childLanes |= e)) : s !== null && (s.childLanes & e) !== e && (s.childLanes |= e), t === n) break;
      t = t.return;
    }
  }
  function Ic(t, e, n, s) {
    var o = t.child;
    for (o !== null && (o.return = t); o !== null; ) {
      var c = o.dependencies;
      if (c !== null) {
        var p = o.child;
        c = c.firstContext;
        t: for (; c !== null; ) {
          var b = c;
          c = o;
          for (var S = 0; S < e.length; S++)
            if (b.context === e[S]) {
              c.lanes |= n, b = c.alternate, b !== null && (b.lanes |= n), Sr(
                c.return,
                n,
                t
              ), s || (p = null);
              break t;
            }
          c = b.next;
        }
      } else if (o.tag === 18) {
        if (p = o.return, p === null) throw Error(r(341));
        p.lanes |= n, c = p.alternate, c !== null && (c.lanes |= n), Sr(p, n, t), p = null;
      } else
        o.tag === 13 && o.memoizedState !== null && o.memoizedState.dehydrated === null ? (o.lanes |= n, p = o.alternate, p !== null && (p.lanes |= n), Sr(
          o.return,
          n,
          t
        ), p = o.child, p = p !== null ? p.sibling : null) : p = o.child;
      if (p !== null) p.return = o;
      else
        for (p = o; p !== null; ) {
          if (p === t) {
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
  function Wa(t, e, n, s) {
    t = null;
    for (var o = e, c = !1; o !== null; ) {
      if (!c) {
        if ((o.flags & 524288) !== 0) c = !0;
        else if ((o.flags & 262144) !== 0) break;
      }
      if (o.tag === 10) {
        var p = o.alternate;
        if (p === null) throw Error(r(387));
        if (p = p.memoizedProps, p !== null) {
          var b = o.type;
          Ue(o.pendingProps.value, p.value) || (t !== null ? t.push(b) : t = [b]);
        }
      } else if (o === Pl.current) {
        if (p = o.alternate, p === null) throw Error(r(387));
        p.memoizedState.memoizedState !== o.memoizedState.memoizedState && (t !== null ? t.push(os) : t = [os]);
      }
      o = o.return;
    }
    return t !== null && Ic(
      e,
      t,
      n,
      s
    ), e.flags |= 262144, t !== null;
  }
  function Tr(t) {
    for (t = t.firstContext; t !== null; ) {
      if (!Ue(
        t.context._currentValue,
        t.memoizedValue
      ))
        return !0;
      t = t.next;
    }
    return !1;
  }
  function Ia(t) {
    Fa = t, Pn = null, t = t.dependencies, t !== null && (t.firstContext = null);
  }
  function he(t) {
    return ap(Fa, t);
  }
  function jr(t, e) {
    return Fa === null && Ia(t), ap(t, e);
  }
  function ap(t, e) {
    var n = e._currentValue;
    if (e = { context: e, memoizedValue: n, next: null }, Pn === null) {
      if (t === null) throw Error(r(308));
      Pn = e, t.dependencies = { lanes: 0, firstContext: e }, t.flags |= 524288;
    } else Pn = Pn.next = e;
    return n;
  }
  var Hw = typeof AbortController < "u" ? AbortController : function() {
    var t = [], e = this.signal = {
      aborted: !1,
      addEventListener: function(n, s) {
        t.push(s);
      }
    };
    this.abort = function() {
      e.aborted = !0, t.forEach(function(n) {
        return n();
      });
    };
  }, qw = a.unstable_scheduleCallback, Yw = a.unstable_NormalPriority, Wt = {
    $$typeof: Ct,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function tu() {
    return {
      controller: new Hw(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function Zs(t) {
    t.refCount--, t.refCount === 0 && qw(Yw, function() {
      t.controller.abort();
    });
  }
  function ip(t, e) {
    if ((t.pendingLanes & 4194048) !== 0) {
      var n = t.transitionTypes;
      for (n === null && (n = t.transitionTypes = []), t = 0; t < e.length; t++) {
        var s = e[t];
        n.indexOf(s) === -1 && n.push(s);
      }
    }
  }
  var Ks = null;
  function Gw(t) {
    var e = t.transitionTypes;
    return t.transitionTypes = null, e;
  }
  var Qs = null, eu = 0, ti = 0, Ui = null;
  function Xw(t, e) {
    if (Qs === null) {
      var n = Qs = [];
      eu = 0, ti = yf(), Ui = {
        status: "pending",
        value: void 0,
        then: function(s) {
          n.push(s);
        }
      };
    }
    return eu++, e.then(sp, sp), e;
  }
  function sp() {
    if (--eu === 0 && (Ks = null, Qs !== null)) {
      Ui !== null && (Ui.status = "fulfilled");
      var t = Qs;
      Qs = null, ti = 0, Ui = null;
      for (var e = 0; e < t.length; e++) (0, t[e])();
    }
  }
  function $w(t, e) {
    var n = [], s = {
      status: "pending",
      value: null,
      reason: null,
      then: function(o) {
        n.push(o);
      }
    };
    return t.then(
      function() {
        s.status = "fulfilled", s.value = e;
        for (var o = 0; o < n.length; o++) (0, n[o])(e);
      },
      function(o) {
        for (s.status = "rejected", s.reason = o, o = 0; o < n.length; o++)
          (0, n[o])(void 0);
      }
    ), s;
  }
  var lp = nt.S;
  nt.S = function(t, e) {
    if (W0 = De(), typeof e == "object" && e !== null && typeof e.then == "function" && Xw(t, e), Ks !== null)
      for (var n = ns; n !== null; )
        ip(n, Ks), n = n.next;
    if (n = t.types, n !== null) {
      for (var s = ns; s !== null; )
        ip(s, n), s = s.next;
      if (ti !== 0) {
        s = Ks, s === null && (s = Ks = []);
        for (var o = 0; o < n.length; o++) {
          var c = n[o];
          s.indexOf(c) === -1 && s.push(c);
        }
      }
    }
    lp !== null && lp(t, e);
  };
  var ei = jn(null);
  function nu() {
    var t = ei.current;
    return t !== null ? t : Ut.pooledCache;
  }
  function Nr(t, e) {
    e === null ? Ht(ei, ei.current) : Ht(ei, e.pool);
  }
  function rp() {
    var t = nu();
    return t === null ? null : { parent: Wt._currentValue, pool: t };
  }
  var Bi = Error(r(460)), au = Error(r(474)), kr = Error(r(542)), Ar = { then: function() {
  } };
  function op(t) {
    return t = t.status, t === "fulfilled" || t === "rejected";
  }
  function cp(t, e, n) {
    switch (n = t[n], n === void 0 ? t.push(e) : n !== e && (e.then(kn, kn), e = n), e.status) {
      case "fulfilled":
        return e.value;
      case "rejected":
        throw t = e.reason, fp(t), t === void 0 && !("reason" in e) ? Error(r(600)) : t;
      default:
        if (typeof e.status == "string") e.then(kn, kn);
        else {
          if (t = Ut, t !== null && 100 < t.shellSuspendCounter)
            throw Error(r(482));
          t = e, t.status = "pending", t.then(
            function(s) {
              if (e.status === "pending") {
                var o = e;
                o.status = "fulfilled", o.value = s;
              }
            },
            function(s) {
              if (e.status === "pending") {
                var o = e;
                o.status = "rejected", o.reason = s;
              }
            }
          );
        }
        switch (e.status) {
          case "fulfilled":
            return e.value;
          case "rejected":
            throw t = e.reason, fp(t), t;
        }
        throw ai = e, Bi;
    }
  }
  function ni(t) {
    try {
      var e = t._init;
      return e(t._payload);
    } catch (n) {
      throw n !== null && typeof n == "object" && typeof n.then == "function" ? (ai = n, Bi) : n;
    }
  }
  var ai = null;
  function up() {
    if (ai === null) throw Error(r(459));
    var t = ai;
    return ai = null, t;
  }
  function fp(t) {
    if (t === Bi || t === kr)
      throw Error(r(483));
  }
  var Hi = null, Ps = 0;
  function Er(t) {
    var e = Ps;
    return Ps += 1, Hi === null && (Hi = []), cp(Hi, t, e);
  }
  function ga(t, e) {
    e = e.props.ref, t.ref = e !== void 0 ? e : null;
  }
  function _r(t, e) {
    throw e.$$typeof === G ? Error(r(525)) : (t = Object.prototype.toString.call(e), Error(
      r(
        31,
        t === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : t
      )
    ));
  }
  function dp(t) {
    function e(_, j) {
      if (t) {
        var z = _.deletions;
        z === null ? (_.deletions = [j], _.flags |= 16) : z.push(j);
      }
    }
    function n(_, j) {
      if (!t) return null;
      for (; j !== null; )
        e(_, j), j = j.sibling;
      return null;
    }
    function s(_) {
      for (var j = /* @__PURE__ */ new Map(); _ !== null; )
        _.key === null ? j.set(_.index, _) : j.set(_.key, _), _ = _.sibling;
      return j;
    }
    function o(_, j) {
      return _ = Kn(_, j), _.index = 0, _.sibling = null, _;
    }
    function c(_, j, z) {
      return _.index = z, t ? (z = _.alternate, z !== null ? (z = z.index, z < j ? (_.flags |= 2, j) : z) : (_.flags |= 134217730, j)) : (_.flags |= 1048576, j);
    }
    function p(_) {
      return t && _.alternate === null && (_.flags |= 134217730), _;
    }
    function b(_, j, z, U) {
      return j === null || j.tag !== 6 ? (j = Kc(z, _.mode, U), j.return = _, j) : (j = o(j, z), j.return = _, j);
    }
    function S(_, j, z, U) {
      var F = z.type;
      return F === rt ? (_ = R(
        _,
        j,
        z.props.children,
        U,
        z.key
      ), ga(_, z), _) : j !== null && (j.elementType === F || typeof F == "object" && F !== null && F.$$typeof === yt && ni(F) === j.type) ? (j = o(j, z.props), ga(j, z), j.return = _, j) : (j = yr(
        z.type,
        z.key,
        z.props,
        null,
        _.mode,
        U
      ), ga(j, z), j.return = _, j);
    }
    function M(_, j, z, U) {
      return j === null || j.tag !== 4 || j.stateNode.containerInfo !== z.containerInfo || j.stateNode.implementation !== z.implementation ? (j = Qc(z, _.mode, U), j.return = _, j) : (j = o(j, z.children || []), j.return = _, j);
    }
    function R(_, j, z, U, F) {
      return j === null || j.tag !== 7 ? (j = Pa(
        z,
        _.mode,
        U,
        F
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
          case at:
            return z = yr(
              j.type,
              j.key,
              j.props,
              null,
              _.mode,
              z
            ), ga(z, j), z.return = _, z;
          case P:
            return j = Qc(
              j,
              _.mode,
              z
            ), j.return = _, j;
          case yt:
            return j = ni(j), B(_, j, z);
        }
        if (_t(j) || st(j))
          return j = Pa(
            j,
            _.mode,
            z,
            null
          ), j.return = _, j;
        if (typeof j.then == "function")
          return B(_, Er(j), z);
        if (j.$$typeof === Ct)
          return B(
            _,
            jr(_, j),
            z
          );
        _r(_, j);
      }
      return null;
    }
    function E(_, j, z, U) {
      var F = j !== null ? j.key : null;
      if (typeof z == "string" && z !== "" || typeof z == "number" || typeof z == "bigint")
        return F !== null ? null : b(_, j, "" + z, U);
      if (typeof z == "object" && z !== null) {
        switch (z.$$typeof) {
          case at:
            return z.key === F ? S(_, j, z, U) : null;
          case P:
            return z.key === F ? M(_, j, z, U) : null;
          case yt:
            return z = ni(z), E(_, j, z, U);
        }
        if (_t(z) || st(z))
          return F !== null ? null : R(_, j, z, U, null);
        if (typeof z.then == "function")
          return E(
            _,
            j,
            Er(z),
            U
          );
        if (z.$$typeof === Ct)
          return E(
            _,
            j,
            jr(_, z),
            U
          );
        _r(_, z);
      }
      return null;
    }
    function D(_, j, z, U, F) {
      if (typeof U == "string" && U !== "" || typeof U == "number" || typeof U == "bigint")
        return _ = _.get(z) || null, b(j, _, "" + U, F);
      if (typeof U == "object" && U !== null) {
        switch (U.$$typeof) {
          case at:
            return _ = _.get(
              U.key === null ? z : U.key
            ) || null, S(j, _, U, F);
          case P:
            return _ = _.get(
              U.key === null ? z : U.key
            ) || null, M(j, _, U, F);
          case yt:
            return U = ni(U), D(
              _,
              j,
              z,
              U,
              F
            );
        }
        if (_t(U) || st(U))
          return _ = _.get(z) || null, R(j, _, U, F, null);
        if (typeof U.then == "function")
          return D(
            _,
            j,
            z,
            Er(U),
            F
          );
        if (U.$$typeof === Ct)
          return D(
            _,
            j,
            z,
            jr(j, U),
            F
          );
        _r(j, U);
      }
      return null;
    }
    function J(_, j, z, U) {
      for (var F = null, Tt = null, it = j, ut = j = 0, ee = null; it !== null && ut < z.length; ut++) {
        it.index > ut ? (ee = it, it = null) : ee = it.sibling;
        var jt = E(
          _,
          it,
          z[ut],
          U
        );
        if (jt === null) {
          it === null && (it = ee);
          break;
        }
        t && it && jt.alternate === null && e(_, it), j = c(jt, j, ut), Tt === null ? F = jt : Tt.sibling = jt, Tt = jt, it = ee;
      }
      if (ut === z.length)
        return n(_, it), xt && Qn(_, ut), F;
      if (it === null) {
        for (; ut < z.length; ut++)
          it = B(_, z[ut], U), it !== null && (j = c(
            it,
            j,
            ut
          ), Tt === null ? F = it : Tt.sibling = it, Tt = it);
        return xt && Qn(_, ut), F;
      }
      for (it = s(it); ut < z.length; ut++)
        ee = D(
          it,
          _,
          ut,
          z[ut],
          U
        ), ee !== null && (t && (jt = ee.alternate, jt !== null && it.delete(jt.key === null ? ut : jt.key)), j = c(
          ee,
          j,
          ut
        ), Tt === null ? F = ee : Tt.sibling = ee, Tt = ee);
      return t && it.forEach(function(Ra) {
        return e(_, Ra);
      }), xt && Qn(_, ut), F;
    }
    function I(_, j, z, U) {
      if (z == null) throw Error(r(151));
      for (var F = null, Tt = null, it = j, ut = j = 0, ee = null, jt = z.next(); it !== null && !jt.done; ut++, jt = z.next()) {
        it.index > ut ? (ee = it, it = null) : ee = it.sibling;
        var Ra = E(_, it, jt.value, U);
        if (Ra === null) {
          it === null && (it = ee);
          break;
        }
        t && it && Ra.alternate === null && e(_, it), j = c(Ra, j, ut), Tt === null ? F = Ra : Tt.sibling = Ra, Tt = Ra, it = ee;
      }
      if (jt.done)
        return n(_, it), xt && Qn(_, ut), F;
      if (it === null) {
        for (; !jt.done; ut++, jt = z.next())
          jt = B(_, jt.value, U), jt !== null && (j = c(jt, j, ut), Tt === null ? F = jt : Tt.sibling = jt, Tt = jt);
        return xt && Qn(_, ut), F;
      }
      for (it = s(it); !jt.done; ut++, jt = z.next())
        jt = D(it, _, ut, jt.value, U), jt !== null && (t && (ee = jt.alternate, ee !== null && it.delete(
          ee.key === null ? ut : ee.key
        )), j = c(jt, j, ut), Tt === null ? F = jt : Tt.sibling = jt, Tt = jt);
      return t && it.forEach(function(NS) {
        return e(_, NS);
      }), xt && Qn(_, ut), F;
    }
    function vt(_, j, z, U) {
      if (typeof z == "object" && z !== null && z.type === rt && z.key === null && z.props.ref === void 0 && (z = z.props.children), typeof z == "object" && z !== null) {
        switch (z.$$typeof) {
          case at:
            t: {
              for (var F = z.key; j !== null; ) {
                if (j.key === F) {
                  if (F = z.type, F === rt) {
                    if (j.tag === 7) {
                      n(
                        _,
                        j.sibling
                      ), U = o(
                        j,
                        z.props.children
                      ), ga(U, z), U.return = _, _ = U;
                      break t;
                    }
                  } else if (j.elementType === F || typeof F == "object" && F !== null && F.$$typeof === yt && ni(F) === j.type) {
                    n(
                      _,
                      j.sibling
                    ), U = o(j, z.props), ga(U, z), U.return = _, _ = U;
                    break t;
                  }
                  n(_, j);
                  break;
                } else e(_, j);
                j = j.sibling;
              }
              z.type === rt ? (U = Pa(
                z.props.children,
                _.mode,
                U,
                z.key
              ), ga(U, z), U.return = _, _ = U) : (U = yr(
                z.type,
                z.key,
                z.props,
                null,
                _.mode,
                U
              ), ga(U, z), U.return = _, _ = U);
            }
            return p(_);
          case P:
            t: {
              for (F = z.key; j !== null; ) {
                if (j.key === F)
                  if (j.tag === 4 && j.stateNode.containerInfo === z.containerInfo && j.stateNode.implementation === z.implementation) {
                    n(
                      _,
                      j.sibling
                    ), U = o(j, z.children || []), U.return = _, _ = U;
                    break t;
                  } else {
                    n(_, j);
                    break;
                  }
                else e(_, j);
                j = j.sibling;
              }
              U = Qc(z, _.mode, U), U.return = _, _ = U;
            }
            return p(_);
          case yt:
            return z = ni(z), vt(
              _,
              j,
              z,
              U
            );
        }
        if (_t(z))
          return J(
            _,
            j,
            z,
            U
          );
        if (st(z)) {
          if (F = st(z), typeof F != "function") throw Error(r(150));
          return z = F.call(z), I(
            _,
            j,
            z,
            U
          );
        }
        if (typeof z.then == "function")
          return vt(
            _,
            j,
            Er(z),
            U
          );
        if (z.$$typeof === Ct)
          return vt(
            _,
            j,
            jr(_, z),
            U
          );
        _r(_, z);
      }
      return typeof z == "string" && z !== "" || typeof z == "number" || typeof z == "bigint" ? (z = "" + z, j !== null && j.tag === 6 ? (n(_, j.sibling), U = o(j, z), U.return = _, _ = U) : (n(_, j), U = Kc(z, _.mode, U), U.return = _, _ = U), p(_)) : n(_, j);
    }
    return function(_, j, z, U) {
      try {
        Ps = 0;
        var F = vt(
          _,
          j,
          z,
          U
        );
        return Hi = null, F;
      } catch (it) {
        if (it === Bi || it === kr) throw it;
        var Tt = Ae(29, it, null, _.mode);
        return Tt.lanes = U, Tt.return = _, Tt;
      }
    };
  }
  var ii = dp(!0), hp = dp(!1), va = !1;
  function iu(t) {
    t.updateQueue = {
      baseState: t.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function su(t, e) {
    t = t.updateQueue, e.updateQueue === t && (e.updateQueue = {
      baseState: t.baseState,
      firstBaseUpdate: t.firstBaseUpdate,
      lastBaseUpdate: t.lastBaseUpdate,
      shared: t.shared,
      callbacks: null
    });
  }
  function ya(t) {
    return { lane: t, tag: 0, payload: null, callback: null, next: null };
  }
  function xa(t, e, n) {
    var s = t.updateQueue;
    if (s === null) return null;
    if (s = s.shared, (Mt & 2) !== 0) {
      var o = s.pending;
      return o === null ? e.next = e : (e.next = o.next, o.next = e), s.pending = e, e = vr(t), Jm(t, null, n), e;
    }
    return gr(t, s, e, n), vr(t);
  }
  function Js(t, e, n) {
    if (e = e.updateQueue, e !== null && (e = e.shared, (n & 4194048) !== 0)) {
      var s = e.lanes;
      s &= t.pendingLanes, n |= s, e.lanes = n, tm(t, n);
    }
  }
  function lu(t, e) {
    var n = t.updateQueue, s = t.alternate;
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
        c === null ? o = c = e : c = c.next = e;
      } else o = c = e;
      n = {
        baseState: s.baseState,
        firstBaseUpdate: o,
        lastBaseUpdate: c,
        shared: s.shared,
        callbacks: s.callbacks
      }, t.updateQueue = n;
      return;
    }
    t = n.lastBaseUpdate, t === null ? n.firstBaseUpdate = e : t.next = e, n.lastBaseUpdate = e;
  }
  var ru = !1;
  function Fs() {
    if (ru) {
      var t = Ui;
      if (t !== null) throw t;
    }
  }
  function Ws(t, e, n, s) {
    ru = !1;
    var o = t.updateQueue;
    va = !1;
    var c = o.firstBaseUpdate, p = o.lastBaseUpdate, b = o.shared.pending;
    if (b !== null) {
      o.shared.pending = null;
      var S = b, M = S.next;
      S.next = null, p === null ? c = M : p.next = M, p = S;
      var R = t.alternate;
      R !== null && (R = R.updateQueue, b = R.lastBaseUpdate, b !== p && (b === null ? R.firstBaseUpdate = M : b.next = M, R.lastBaseUpdate = S));
    }
    if (c !== null) {
      var B = o.baseState;
      p = 0, R = M = S = null, b = c;
      do {
        var E = b.lane & -536870913, D = E !== b.lane;
        if (D ? (St & E) === E : (s & E) === E) {
          E !== 0 && E === ti && (ru = !0), R !== null && (R = R.next = {
            lane: 0,
            tag: b.tag,
            payload: b.payload,
            callback: null,
            next: null
          });
          t: {
            var J = t, I = b;
            E = e;
            var vt = n;
            switch (I.tag) {
              case 1:
                if (J = I.payload, typeof J == "function") {
                  B = J.call(vt, B, E);
                  break t;
                }
                B = J;
                break t;
              case 3:
                J.flags = J.flags & -65537 | 128;
              case 0:
                if (J = I.payload, E = typeof J == "function" ? J.call(vt, B, E) : J, E == null) break t;
                B = Q({}, B, E);
                break t;
              case 2:
                va = !0;
            }
          }
          E = b.callback, E !== null && (t.flags |= 64, D && (t.flags |= 8192), D = o.callbacks, D === null ? o.callbacks = [E] : D.push(E));
        } else
          D = {
            lane: E,
            tag: b.tag,
            payload: b.payload,
            callback: b.callback,
            next: null
          }, R === null ? (M = R = D, S = B) : R = R.next = D, p |= E;
        if (b = b.next, b === null) {
          if (b = o.shared.pending, b === null)
            break;
          D = b, b = D.next, D.next = null, o.lastBaseUpdate = D, o.shared.pending = null;
        }
      } while (!0);
      R === null && (S = B), o.baseState = S, o.firstBaseUpdate = M, o.lastBaseUpdate = R, c === null && (o.shared.lanes = 0), ka |= p, t.lanes = p, t.memoizedState = B;
    }
  }
  function mp(t, e) {
    if (typeof t != "function")
      throw Error(r(191, t));
    t.call(e);
  }
  function pp(t, e) {
    var n = t.callbacks;
    if (n !== null)
      for (t.callbacks = null, t = 0; t < n.length; t++)
        mp(n[t], e);
  }
  var ba = jn(null), Mr = jn(0);
  function gp(t, e) {
    t = ea, Ht(Mr, t), Ht(ba, e), ea = t | e.baseLanes;
  }
  function ou() {
    Ht(Mr, ea), Ht(ba, ba.current);
  }
  function cu() {
    ea = Mr.current, fe(ba), fe(Mr);
  }
  var me = jn(null), xe = null;
  function wa(t) {
    var e = t.alternate;
    Ht(pe, pe.current & 1), Ht(me, t), xe === null && (e === null || ba.current !== null || e.memoizedState !== null) && (xe = t);
  }
  function uu(t) {
    Ht(pe, pe.current), Ht(me, t), xe === null && (xe = t);
  }
  function vp(t) {
    t.tag === 22 ? (Ht(pe, pe.current), Ht(me, t), xe === null && (xe = t)) : Sa();
  }
  function Sa() {
    Ht(pe, pe.current), Ht(me, me.current);
  }
  function Be(t) {
    fe(me), xe === t && (xe = null), fe(pe);
  }
  var pe = jn(0);
  function Is(t, e) {
    Ht(me, me.current), Ht(pe, e);
  }
  function fu(t) {
    fe(pe), fe(me), xe === t && (xe = null);
  }
  function Cr(t) {
    for (var e = t; e !== null; ) {
      if (e.tag === 13) {
        var n = e.memoizedState;
        if (n !== null && (n = n.dehydrated, n === null || Df(n) || Rf(n)))
          return e;
      } else if (e.tag === 19 && e.memoizedProps.revealOrder !== "independent") {
        if ((e.flags & 128) !== 0) return e;
      } else if (e.child !== null) {
        e.child.return = e, e = e.child;
        continue;
      }
      if (e === t) break;
      for (; e.sibling === null; ) {
        if (e.return === null || e.return === t) return null;
        e = e.return;
      }
      e.sibling.return = e.return, e = e.sibling;
    }
    return null;
  }
  var Fn = 0, gt = null, Vt = null, It = null, zr = !1, qi = !1, si = !1, Or = 0, tl = 0, Yi = null, Zw = 0;
  function Zt() {
    throw Error(r(321));
  }
  function du(t, e) {
    if (e === null) return !1;
    for (var n = 0; n < e.length && n < t.length; n++)
      if (!Ue(t[n], e[n])) return !1;
    return !0;
  }
  function hu(t, e, n, s, o, c) {
    return Fn = c, gt = e, e.memoizedState = null, e.updateQueue = null, e.lanes = 0, nt.H = t === null || t.memoizedState === null ? t0 : e0, si = !1, c = n(s, o), si = !1, qi && (c = xp(
      e,
      n,
      s,
      o
    )), yp(t), c;
  }
  function yp(t) {
    nt.H = Hr;
    var e = Vt !== null && Vt.next !== null;
    if (Fn = 0, It = Vt = gt = null, zr = !1, tl = 0, Yi = null, e) throw Error(r(300));
    t === null || te || (t = t.dependencies, t !== null && Tr(t) && (te = !0));
  }
  function xp(t, e, n, s) {
    gt = t;
    var o = 0;
    do {
      if (qi && (Yi = null), tl = 0, qi = !1, 25 <= o) throw Error(r(301));
      if (o += 1, It = Vt = null, t.updateQueue != null) {
        var c = t.updateQueue;
        c.lastEffect = null, c.events = null, c.stores = null, c.memoCache != null && (c.memoCache.index = 0);
      }
      nt.H = t2, c = e(n, s);
    } while (qi);
    return c;
  }
  function Kw() {
    var t = nt.H, e = t.useState()[0];
    return e = typeof e.then == "function" ? el(e) : e, t = t.useState()[0], (Vt !== null ? Vt.memoizedState : null) !== t && (gt.flags |= 1024), e;
  }
  function mu() {
    var t = Or !== 0;
    return Or = 0, t;
  }
  function pu(t, e, n) {
    e.updateQueue = t.updateQueue, e.flags &= -2053, t.lanes &= ~n;
  }
  function gu(t) {
    if (zr) {
      for (t = t.memoizedState; t !== null; ) {
        var e = t.queue;
        e !== null && (e.pending = null), t = t.next;
      }
      zr = !1;
    }
    Fn = 0, It = Vt = gt = null, qi = !1, tl = Or = 0, Yi = null;
  }
  function we() {
    var t = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return It === null ? gt.memoizedState = It = t : It = It.next = t, It;
  }
  function Pt() {
    if (Vt === null) {
      var t = gt.alternate;
      t = t !== null ? t.memoizedState : null;
    } else t = Vt.next;
    var e = It === null ? gt.memoizedState : It.next;
    if (e !== null)
      It = e, Vt = t;
    else {
      if (t === null)
        throw gt.alternate === null ? Error(r(467)) : Error(r(310));
      Vt = t, t = {
        memoizedState: Vt.memoizedState,
        baseState: Vt.baseState,
        baseQueue: Vt.baseQueue,
        queue: Vt.queue,
        next: null
      }, It === null ? gt.memoizedState = It = t : It = It.next = t;
    }
    return It;
  }
  function Dr() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function el(t) {
    var e = tl;
    return tl += 1, Yi === null && (Yi = []), t = cp(Yi, t, e), e = gt, (It === null ? e.memoizedState : It.next) === null && (e = e.alternate, nt.H = e === null || e.memoizedState === null ? t0 : e0), t;
  }
  function Rr(t) {
    if (t !== null && typeof t == "object") {
      if (typeof t.then == "function") return el(t);
      if (t.$$typeof === $) return;
      if (t.$$typeof === Ct) return he(t);
    }
    throw Error(r(438, String(t)));
  }
  function vu(t) {
    var e = null, n = gt.updateQueue;
    if (n !== null && (e = n.memoCache), e == null) {
      var s = gt.alternate;
      s !== null && (s = s.updateQueue, s !== null && (s = s.memoCache, s != null && (e = {
        data: s.data.map(function(o) {
          return o.slice();
        }),
        index: 0
      })));
    }
    if (e == null && (e = { data: [], index: 0 }), n === null && (n = Dr(), gt.updateQueue = n), n.memoCache = e, n = e.data[e.index], n === void 0)
      for (n = e.data[e.index] = Array(t), s = 0; s < t; s++)
        n[s] = ct;
    return e.index++, n;
  }
  function Wn(t, e) {
    return typeof e == "function" ? e(t) : e;
  }
  function Vr(t) {
    var e = Pt();
    return yu(e, Vt, t);
  }
  function yu(t, e, n) {
    var s = t.queue;
    if (s === null) throw Error(r(311));
    s.lastRenderedReducer = n;
    var o = t.baseQueue, c = s.pending;
    if (c !== null) {
      if (o !== null) {
        var p = o.next;
        o.next = c.next, c.next = p;
      }
      e.baseQueue = o = c, s.pending = null;
    }
    if (c = t.baseState, o === null) t.memoizedState = c;
    else {
      e = o.next;
      var b = p = null, S = null, M = e, R = !1;
      do {
        var B = M.lane & -536870913;
        if (B !== M.lane ? (St & B) === B : (Fn & B) === B) {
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
            }), B === ti && (R = !0);
          else if ((Fn & E) === E) {
            M = M.next, E === ti && (R = !0);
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
            }, S === null ? (b = S = B, p = c) : S = S.next = B, gt.lanes |= E, ka |= E;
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
          }, S === null ? (b = S = E, p = c) : S = S.next = E, gt.lanes |= B, ka |= B;
        M = M.next;
      } while (M !== null && M !== e);
      if (S === null ? p = c : S.next = b, !Ue(c, t.memoizedState) && (te = !0, R && (n = Ui, n !== null)))
        throw n;
      t.memoizedState = c, t.baseState = p, t.baseQueue = S, s.lastRenderedState = c;
    }
    return o === null && (s.lanes = 0), [t.memoizedState, s.dispatch];
  }
  function xu(t) {
    var e = Pt(), n = e.queue;
    if (n === null) throw Error(r(311));
    n.lastRenderedReducer = t;
    var s = n.dispatch, o = n.pending, c = e.memoizedState;
    if (o !== null) {
      n.pending = null;
      var p = o = o.next;
      do
        c = t(c, p.action), p = p.next;
      while (p !== o);
      Ue(c, e.memoizedState) || (te = !0), e.memoizedState = c, e.baseQueue === null && (e.baseState = c), n.lastRenderedState = c;
    }
    return [c, s];
  }
  function bp(t, e, n) {
    var s = gt, o = Pt(), c = xt;
    if (c) {
      if (n === void 0) throw Error(r(407));
      n = n();
    } else n = e();
    var p = !Ue(
      (Vt || o).memoizedState,
      n
    );
    if (p && (o.memoizedState = n, te = !0), o = o.queue, Su(Tp.bind(null, s, o, t), [
      t
    ]), t = o.getSnapshot !== e || p || It !== null && (It.memoizedState.tag & 1) !== 0, Gi(
      t ? 9 : 8,
      { destroy: void 0 },
      Sp.bind(null, s, o, n, e),
      null
    ), t) {
      if (s.flags |= 2048, Ut === null) throw Error(r(349));
      c || (Fn & 127) !== 0 || wp(s, e, n);
    }
    return n;
  }
  function wp(t, e, n) {
    t.flags |= 16384, t = { getSnapshot: e, value: n }, e = gt.updateQueue, e === null ? (e = Dr(), gt.updateQueue = e, e.stores = [t]) : (n = e.stores, n === null ? e.stores = [t] : n.push(t));
  }
  function Sp(t, e, n, s) {
    e.value = n, e.getSnapshot = s, jp(e) && Np(t);
  }
  function Tp(t, e, n) {
    return n(function() {
      jp(e) && Np(t);
    });
  }
  function jp(t) {
    var e = t.getSnapshot;
    t = t.value;
    try {
      var n = e();
      return !Ue(t, n);
    } catch {
      return !0;
    }
  }
  function Np(t) {
    var e = Qa(t, 2);
    e !== null && Ce(e, t, 2);
  }
  function bu(t) {
    var e = we();
    if (typeof t == "function") {
      var n = t;
      if (t = n(), si) {
        ca(!0);
        try {
          n();
        } finally {
          ca(!1);
        }
      }
    }
    return e.memoizedState = e.baseState = t, e.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Wn,
      lastRenderedState: t
    }, e;
  }
  function kp(t, e, n, s) {
    return t.baseState = n, yu(
      t,
      Vt,
      typeof s == "function" ? s : Wn
    );
  }
  function Qw(t, e, n, s, o) {
    if (Br(t)) throw Error(r(485));
    if (t = e.action, t !== null) {
      var c = {
        payload: o,
        action: t,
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
      nt.T !== null ? n(!0) : c.isTransition = !1, s(c), n = e.pending, n === null ? (c.next = e.pending = c, Ap(e, c)) : (c.next = n.next, e.pending = n.next = c);
    }
  }
  function Ap(t, e) {
    var n = e.action, s = e.payload, o = t.state;
    if (e.isTransition) {
      var c = nt.T, p = {};
      p.types = c !== null ? c.types : null, nt.T = p;
      try {
        var b = n(o, s), S = nt.S;
        S !== null && S(p, b), Ep(t, e, b);
      } catch (M) {
        wu(t, e, M);
      } finally {
        c !== null && p.types !== null && (c.types = p.types), nt.T = c;
      }
    } else
      try {
        c = n(o, s), Ep(t, e, c);
      } catch (M) {
        wu(t, e, M);
      }
  }
  function Ep(t, e, n) {
    n !== null && typeof n == "object" && typeof n.then == "function" ? n.then(
      function(s) {
        _p(t, e, s);
      },
      function(s) {
        return wu(t, e, s);
      }
    ) : _p(t, e, n);
  }
  function _p(t, e, n) {
    e.status = "fulfilled", e.value = n, Mp(e), t.state = n, e = t.pending, e !== null && (n = e.next, n === e ? t.pending = null : (n = n.next, e.next = n, Ap(t, n)));
  }
  function wu(t, e, n) {
    var s = t.pending;
    if (t.pending = null, s !== null) {
      s = s.next;
      do
        e.status = "rejected", e.reason = n, Mp(e), e = e.next;
      while (e !== s);
    }
    t.action = null;
  }
  function Mp(t) {
    t = t.listeners;
    for (var e = 0; e < t.length; e++) (0, t[e])();
  }
  function Cp(t, e) {
    return e;
  }
  function zp(t, e) {
    if (xt) {
      var n = Ut.formState;
      if (n !== null) {
        t: {
          var s = gt;
          if (xt) {
            if (qt) {
              e: {
                for (var o = qt, c = Fe; o.nodeType !== 8; ) {
                  if (!c) {
                    o = null;
                    break e;
                  }
                  if (o = Ie(
                    o.nextSibling
                  ), o === null) {
                    o = null;
                    break e;
                  }
                }
                c = o.data, o = c === "F!" || c === "F" ? o : null;
              }
              if (o) {
                qt = Ie(
                  o.nextSibling
                ), s = o.data === "F!";
                break t;
              }
            }
            ma(s);
          }
          s = !1;
        }
        s && (e = n[0]);
      }
    }
    return n = we(), n.memoizedState = n.baseState = e, s = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Cp,
      lastRenderedState: e
    }, n.queue = s, n = Fp.bind(
      null,
      gt,
      s
    ), s.dispatch = n, s = bu(!1), c = Au.bind(
      null,
      gt,
      !1,
      s.queue
    ), s = we(), o = {
      state: e,
      dispatch: null,
      action: t,
      pending: null
    }, s.queue = o, n = Qw.bind(
      null,
      gt,
      o,
      c,
      n
    ), o.dispatch = n, s.memoizedState = t, [e, n, !1];
  }
  function Op(t) {
    var e = Pt();
    return Dp(e, Vt, t);
  }
  function Dp(t, e, n) {
    if (e = yu(
      t,
      e,
      Cp
    )[0], t = Vr(Wn)[0], typeof e == "object" && e !== null && typeof e.then == "function")
      try {
        var s = el(e);
      } catch (p) {
        throw p === Bi ? kr : p;
      }
    else s = e;
    e = Pt();
    var o = e.queue, c = o.dispatch;
    return n !== e.memoizedState && (gt.flags |= 2048, Gi(
      9,
      { destroy: void 0 },
      Pw.bind(null, o, n),
      null
    )), [s, c, t];
  }
  function Pw(t, e) {
    t.action = e;
  }
  function Rp(t) {
    var e = Pt(), n = Vt;
    if (n !== null)
      return Dp(e, n, t);
    Pt(), e = e.memoizedState, n = Pt();
    var s = n.queue.dispatch;
    return n.memoizedState = t, [e, s, !1];
  }
  function Gi(t, e, n, s) {
    return t = { tag: t, create: n, deps: s, inst: e, next: null }, e = gt.updateQueue, e === null && (e = Dr(), gt.updateQueue = e), n = e.lastEffect, n === null ? e.lastEffect = t.next = t : (s = n.next, n.next = t, t.next = s, e.lastEffect = t), t;
  }
  function Vp() {
    return Pt().memoizedState;
  }
  function Lr(t, e, n, s) {
    var o = we();
    gt.flags |= t, o.memoizedState = Gi(
      1 | e,
      { destroy: void 0 },
      n,
      s === void 0 ? null : s
    );
  }
  function Ur(t, e, n, s) {
    var o = Pt();
    s = s === void 0 ? null : s;
    var c = o.memoizedState.inst;
    Vt !== null && s !== null && du(s, Vt.memoizedState.deps) ? o.memoizedState = Gi(e, c, n, s) : (gt.flags |= t, o.memoizedState = Gi(
      1 | e,
      c,
      n,
      s
    ));
  }
  function Lp(t, e) {
    Lr(8390656, 8, t, e);
  }
  function Su(t, e) {
    Ur(2048, 8, t, e);
  }
  function Jw(t) {
    gt.flags |= 4;
    var e = gt.updateQueue;
    if (e === null)
      e = Dr(), gt.updateQueue = e, e.events = [t];
    else {
      var n = e.events;
      n === null ? e.events = [t] : n.push(t);
    }
  }
  function Up(t) {
    var e = Pt().memoizedState;
    return Jw({ ref: e, nextImpl: t }), function() {
      if ((Mt & 2) !== 0) throw Error(r(440));
      return e.impl.apply(void 0, arguments);
    };
  }
  function Bp(t, e) {
    return Ur(4, 2, t, e);
  }
  function Hp(t, e) {
    return Ur(4, 4, t, e);
  }
  function qp(t, e) {
    if (typeof e == "function") {
      t = t();
      var n = e(t);
      return function() {
        typeof n == "function" ? n() : e(null);
      };
    }
    if (e != null)
      return t = t(), e.current = t, function() {
        e.current = null;
      };
  }
  function Yp(t, e, n) {
    n = n != null ? n.concat([t]) : null, Ur(4, 4, qp.bind(null, e, t), n);
  }
  function Tu() {
  }
  function Gp(t, e) {
    var n = Pt();
    e = e === void 0 ? null : e;
    var s = n.memoizedState;
    return e !== null && du(e, s[1]) ? s[0] : (n.memoizedState = [t, e], t);
  }
  function Xp(t, e) {
    var n = Pt();
    e = e === void 0 ? null : e;
    var s = n.memoizedState;
    if (e !== null && du(e, s[1]))
      return s[0];
    if (s = t(), si) {
      ca(!0);
      try {
        t();
      } finally {
        ca(!1);
      }
    }
    return n.memoizedState = [s, e], s;
  }
  function ju(t, e, n) {
    return n === void 0 || (Fn & 1073741824) !== 0 && (St & 261930) === 0 ? t.memoizedState = e : (t.memoizedState = n, t = tg(), gt.lanes |= t, ka |= t, n);
  }
  function $p(t, e, n, s) {
    return Ue(n, e) ? n : ba.current !== null ? (t = ju(t, n, s), Ue(t, e) || (te = !0), t) : (Fn & 106) === 0 || (Fn & 1073741824) !== 0 && (St & 261930) === 0 ? (te = !0, t.memoizedState = n) : (t = tg(), gt.lanes |= t, ka |= t, e);
  }
  function Zp(t, e, n, s, o) {
    var c = ft.p;
    ft.p = c !== 0 && 8 > c ? c : 8;
    var p = nt.T, b = {};
    b.types = p !== null ? p.types : null, nt.T = b, Au(t, !1, e, n);
    try {
      var S = o(), M = nt.S;
      if (M !== null && M(b, S), S !== null && typeof S == "object" && typeof S.then == "function") {
        var R = $w(
          S,
          s
        );
        nl(
          t,
          e,
          R,
          Ge(t)
        );
      } else
        nl(
          t,
          e,
          s,
          Ge(t)
        );
    } catch (B) {
      nl(
        t,
        e,
        { then: function() {
        }, status: "rejected", reason: B },
        Ge()
      );
    } finally {
      ft.p = c, p !== null && b.types !== null && (p.types = b.types), nt.T = p;
    }
  }
  function Fw() {
  }
  function Nu(t, e, n, s) {
    if (t.tag !== 5) throw Error(r(476));
    var o = Kp(t).queue;
    Zp(
      t,
      o,
      e,
      qn,
      n === null ? Fw : function() {
        return Qp(t), n(s);
      }
    );
  }
  function Kp(t) {
    var e = t.memoizedState;
    if (e !== null) return e;
    e = {
      memoizedState: qn,
      baseState: qn,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Wn,
        lastRenderedState: qn
      },
      next: null
    };
    var n = {};
    return e.next = {
      memoizedState: n,
      baseState: n,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Wn,
        lastRenderedState: n
      },
      next: null
    }, t.memoizedState = e, t = t.alternate, t !== null && (t.memoizedState = e), e;
  }
  function Qp(t) {
    var e = Kp(t);
    e.next === null && (e = t.alternate.memoizedState), nl(
      t,
      e.next.queue,
      {},
      Ge()
    );
  }
  function ku() {
    return he(os);
  }
  function Pp() {
    return Pt().memoizedState;
  }
  function Jp() {
    return Pt().memoizedState;
  }
  function Ww(t) {
    for (var e = t.return; e !== null; ) {
      switch (e.tag) {
        case 24:
        case 3:
          var n = Ge();
          t = ya(n);
          var s = xa(e, t, n);
          s !== null && (Ce(s, e, n), Js(s, e, n)), e = { cache: tu() }, t.payload = e;
          return;
      }
      e = e.return;
    }
  }
  function Iw(t, e, n) {
    var s = Ge();
    n = {
      lane: s,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, Br(t) ? Wp(e, n) : (n = $c(t, e, n, s), n !== null && (Ce(n, t, s), Ip(n, e, s)));
  }
  function Fp(t, e, n) {
    var s = Ge();
    nl(t, e, n, s);
  }
  function nl(t, e, n, s) {
    var o = {
      lane: s,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (Br(t)) Wp(e, o);
    else {
      var c = t.alternate;
      if (t.lanes === 0 && (c === null || c.lanes === 0) && (c = e.lastRenderedReducer, c !== null))
        try {
          var p = e.lastRenderedState, b = c(p, n);
          if (o.hasEagerState = !0, o.eagerState = b, Ue(b, p))
            return gr(t, e, o, 0), Ut === null && pr(), !1;
        } catch {
        }
      if (n = $c(t, e, o, s), n !== null)
        return Ce(n, t, s), Ip(n, e, s), !0;
    }
    return !1;
  }
  function Au(t, e, n, s) {
    if (s = {
      lane: 2,
      revertLane: yf(),
      gesture: null,
      action: s,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, Br(t)) {
      if (e) throw Error(r(479));
    } else
      e = $c(
        t,
        n,
        s,
        2
      ), e !== null && Ce(e, t, 2);
  }
  function Br(t) {
    var e = t.alternate;
    return t === gt || e !== null && e === gt;
  }
  function Wp(t, e) {
    qi = zr = !0;
    var n = t.pending;
    n === null ? e.next = e : (e.next = n.next, n.next = e), t.pending = e;
  }
  function Ip(t, e, n) {
    if ((n & 4194048) !== 0) {
      var s = e.lanes;
      s &= t.pendingLanes, n |= s, e.lanes = n, tm(t, n);
    }
  }
  var Hr = {
    readContext: he,
    use: Rr,
    useCallback: Zt,
    useContext: Zt,
    useEffect: Zt,
    useImperativeHandle: Zt,
    useLayoutEffect: Zt,
    useInsertionEffect: Zt,
    useMemo: Zt,
    useReducer: Zt,
    useRef: Zt,
    useState: Zt,
    useDebugValue: Zt,
    useDeferredValue: Zt,
    useTransition: Zt,
    useSyncExternalStore: Zt,
    useId: Zt,
    useHostTransitionStatus: Zt,
    useFormState: Zt,
    useActionState: Zt,
    useOptimistic: Zt,
    useMemoCache: Zt,
    useCacheRefresh: Zt,
    useEffectEvent: Zt
  }, t0 = {
    readContext: he,
    use: Rr,
    useCallback: function(t, e) {
      return we().memoizedState = [
        t,
        e === void 0 ? null : e
      ], t;
    },
    useContext: he,
    useEffect: Lp,
    useImperativeHandle: function(t, e, n) {
      n = n != null ? n.concat([t]) : null, Lr(
        4194308,
        4,
        qp.bind(null, e, t),
        n
      );
    },
    useLayoutEffect: function(t, e) {
      return Lr(4194308, 4, t, e);
    },
    useInsertionEffect: function(t, e) {
      Lr(4, 2, t, e);
    },
    useMemo: function(t, e) {
      var n = we();
      e = e === void 0 ? null : e;
      var s = t();
      if (si) {
        ca(!0);
        try {
          t();
        } finally {
          ca(!1);
        }
      }
      return n.memoizedState = [s, e], s;
    },
    useReducer: function(t, e, n) {
      var s = we();
      if (n !== void 0) {
        var o = n(e);
        if (si) {
          ca(!0);
          try {
            n(e);
          } finally {
            ca(!1);
          }
        }
      } else o = e;
      return s.memoizedState = s.baseState = o, t = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: t,
        lastRenderedState: o
      }, s.queue = t, t = t.dispatch = Iw.bind(
        null,
        gt,
        t
      ), [s.memoizedState, t];
    },
    useRef: function(t) {
      var e = we();
      return t = { current: t }, e.memoizedState = t;
    },
    useState: function(t) {
      t = bu(t);
      var e = t.queue, n = Fp.bind(null, gt, e);
      return e.dispatch = n, [t.memoizedState, n];
    },
    useDebugValue: Tu,
    useDeferredValue: function(t, e) {
      var n = we();
      return ju(n, t, e);
    },
    useTransition: function() {
      var t = bu(!1);
      return t = Zp.bind(
        null,
        gt,
        t.queue,
        !0,
        !1
      ), we().memoizedState = t, [!1, t];
    },
    useSyncExternalStore: function(t, e, n) {
      var s = gt, o = we();
      if (xt) {
        if (n === void 0)
          throw Error(r(407));
        n = n();
      } else {
        if (n = e(), Ut === null)
          throw Error(r(349));
        (St & 127) !== 0 || wp(s, e, n);
      }
      o.memoizedState = n;
      var c = { value: n, getSnapshot: e };
      return o.queue = c, Lp(Tp.bind(null, s, c, t), [
        t
      ]), s.flags |= 2048, Gi(
        9,
        { destroy: void 0 },
        Sp.bind(
          null,
          s,
          c,
          n,
          e
        ),
        null
      ), n;
    },
    useId: function() {
      var t = we(), e = Ut.identifierPrefix;
      if (xt) {
        var n = En, s = An;
        n = (s & ~(1 << 32 - Ve(s) - 1)).toString(32) + n, e = "_" + e + "R_" + n, n = Or++, 0 < n && (e += "H" + n.toString(32)), e += "_";
      } else
        n = Zw++, e = "_" + e + "r_" + n.toString(32) + "_";
      return t.memoizedState = e;
    },
    useHostTransitionStatus: ku,
    useFormState: zp,
    useActionState: zp,
    useOptimistic: function(t) {
      var e = we();
      e.memoizedState = e.baseState = t;
      var n = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return e.queue = n, e = Au.bind(
        null,
        gt,
        !0,
        n
      ), n.dispatch = e, [t, e];
    },
    useMemoCache: vu,
    useCacheRefresh: function() {
      return we().memoizedState = Ww.bind(
        null,
        gt
      );
    },
    useEffectEvent: function(t) {
      var e = we(), n = { impl: t };
      return e.memoizedState = n, function() {
        if ((Mt & 2) !== 0)
          throw Error(r(440));
        return n.impl.apply(void 0, arguments);
      };
    }
  }, e0 = {
    readContext: he,
    use: Rr,
    useCallback: Gp,
    useContext: he,
    useEffect: Su,
    useImperativeHandle: Yp,
    useInsertionEffect: Bp,
    useLayoutEffect: Hp,
    useMemo: Xp,
    useReducer: Vr,
    useRef: Vp,
    useState: function() {
      return Vr(Wn);
    },
    useDebugValue: Tu,
    useDeferredValue: function(t, e) {
      var n = Pt();
      return $p(
        n,
        Vt.memoizedState,
        t,
        e
      );
    },
    useTransition: function() {
      var t = Vr(Wn)[0], e = Pt().memoizedState;
      return [
        typeof t == "boolean" ? t : el(t),
        e
      ];
    },
    useSyncExternalStore: bp,
    useId: Pp,
    useHostTransitionStatus: ku,
    useFormState: Op,
    useActionState: Op,
    useOptimistic: function(t, e) {
      var n = Pt();
      return kp(n, Vt, t, e);
    },
    useMemoCache: vu,
    useCacheRefresh: Jp,
    useEffectEvent: Up
  }, t2 = {
    readContext: he,
    use: Rr,
    useCallback: Gp,
    useContext: he,
    useEffect: Su,
    useImperativeHandle: Yp,
    useInsertionEffect: Bp,
    useLayoutEffect: Hp,
    useMemo: Xp,
    useReducer: xu,
    useRef: Vp,
    useState: function() {
      return xu(Wn);
    },
    useDebugValue: Tu,
    useDeferredValue: function(t, e) {
      var n = Pt();
      return Vt === null ? ju(n, t, e) : $p(
        n,
        Vt.memoizedState,
        t,
        e
      );
    },
    useTransition: function() {
      var t = xu(Wn)[0], e = Pt().memoizedState;
      return [
        typeof t == "boolean" ? t : el(t),
        e
      ];
    },
    useSyncExternalStore: bp,
    useId: Pp,
    useHostTransitionStatus: ku,
    useFormState: Rp,
    useActionState: Rp,
    useOptimistic: function(t, e) {
      var n = Pt();
      return Vt !== null ? kp(n, Vt, t, e) : (n.baseState = t, [t, n.queue.dispatch]);
    },
    useMemoCache: vu,
    useCacheRefresh: Jp,
    useEffectEvent: Up
  };
  function Eu(t, e, n, s) {
    e = t.memoizedState, n = n(s, e), n = n == null ? e : Q({}, e, n), t.memoizedState = n, t.lanes === 0 && (t.updateQueue.baseState = n);
  }
  var _u = {
    enqueueSetState: function(t, e, n) {
      t = t._reactInternals;
      var s = Ge(), o = ya(s);
      o.payload = e, n != null && (o.callback = n), e = xa(t, o, s), e !== null && (Ce(e, t, s), Js(e, t, s));
    },
    enqueueReplaceState: function(t, e, n) {
      t = t._reactInternals;
      var s = Ge(), o = ya(s);
      o.tag = 1, o.payload = e, n != null && (o.callback = n), e = xa(t, o, s), e !== null && (Ce(e, t, s), Js(e, t, s));
    },
    enqueueForceUpdate: function(t, e) {
      t = t._reactInternals;
      var n = Ge(), s = ya(n);
      s.tag = 2, e != null && (s.callback = e), e = xa(t, s, n), e !== null && (Ce(e, t, n), Js(e, t, n));
    }
  };
  function n0(t, e, n, s, o, c, p) {
    return t = t.stateNode, typeof t.shouldComponentUpdate == "function" ? t.shouldComponentUpdate(s, c, p) : e.prototype && e.prototype.isPureReactComponent ? !Ys(n, s) || !Ys(o, c) : !0;
  }
  function a0(t, e, n, s) {
    t = e.state, typeof e.componentWillReceiveProps == "function" && e.componentWillReceiveProps(n, s), typeof e.UNSAFE_componentWillReceiveProps == "function" && e.UNSAFE_componentWillReceiveProps(n, s), e.state !== t && _u.enqueueReplaceState(e, e.state, null);
  }
  function li(t, e) {
    var n = e;
    if ("ref" in e) {
      n = {};
      for (var s in e)
        s !== "ref" && (n[s] = e[s]);
    }
    if (t = t.defaultProps) {
      n === e && (n = Q({}, n));
      for (var o in t)
        n[o] === void 0 && (n[o] = t[o]);
    }
    return n;
  }
  function i0(t) {
    mr(t);
  }
  function s0(t) {
    console.error(t);
  }
  function l0(t) {
    mr(t);
  }
  function qr(t, e) {
    try {
      var n = t.onUncaughtError;
      n(e.value, { componentStack: e.stack });
    } catch (s) {
      setTimeout(function() {
        throw s;
      });
    }
  }
  function r0(t, e, n) {
    try {
      var s = t.onCaughtError;
      s(n.value, {
        componentStack: n.stack,
        errorBoundary: e.tag === 1 ? e.stateNode : null
      });
    } catch (o) {
      setTimeout(function() {
        throw o;
      });
    }
  }
  function Mu(t, e, n) {
    return n = ya(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
      qr(t, e);
    }, n;
  }
  function o0(t) {
    return t = ya(t), t.tag = 3, t;
  }
  function c0(t, e, n, s) {
    var o = n.type.getDerivedStateFromError;
    if (typeof o == "function") {
      var c = s.value;
      t.payload = function() {
        return o(c);
      }, t.callback = function() {
        r0(e, n, s);
      };
    }
    var p = n.stateNode;
    p !== null && typeof p.componentDidCatch == "function" && (t.callback = function() {
      r0(e, n, s), typeof o != "function" && (Aa === null ? Aa = /* @__PURE__ */ new Set([this]) : Aa.add(this));
      var b = s.stack;
      this.componentDidCatch(s.value, {
        componentStack: b !== null ? b : ""
      });
    });
  }
  function e2(t, e, n, s, o) {
    if (n.flags |= 32768, s !== null && typeof s == "object" && typeof s.then == "function") {
      if (e = n.alternate, e !== null && Wa(
        e,
        n,
        o,
        !0
      ), n = me.current, n !== null) {
        switch (n.tag) {
          case 31:
          case 13:
          case 19:
            return xe === null ? oo() : n.alternate === null && Kt === 0 && (Kt = 3), n.flags &= -257, n.flags |= 65536, n.lanes = o, s === Ar ? n.flags |= 16384 : (e = n.updateQueue, e === null ? n.updateQueue = /* @__PURE__ */ new Set([s]) : e.add(s), pf(t, s, o)), !1;
          case 22:
            return n.flags |= 65536, s === Ar ? n.flags |= 16384 : (e = n.updateQueue, e === null ? (e = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([s])
            }, n.updateQueue = e) : (n = e.retryQueue, n === null ? e.retryQueue = /* @__PURE__ */ new Set([s]) : n.add(s)), pf(t, s, o)), !1;
        }
        throw Error(r(435, n.tag));
      }
      return pf(t, s, o), oo(), !1;
    }
    if (xt)
      return e = me.current, e !== null ? ((e.flags & 65536) === 0 && (e.flags |= 256), e.flags |= 65536, e.lanes = o, s !== Jc && (t = Error(r(422), { cause: s }), $s(Qe(t, n)))) : (s !== Jc && (e = Error(r(423), {
        cause: s
      }), $s(
        Qe(e, n)
      )), t = t.current.alternate, t.flags |= 65536, o &= -o, t.lanes |= o, s = Qe(s, n), o = Mu(
        t.stateNode,
        s,
        o
      ), lu(t, o), Kt !== 4 && (Kt = 2)), !1;
    var c = Error(r(520), { cause: s });
    if (c = Qe(c, n), ul === null ? ul = [c] : ul.push(c), Kt !== 4 && (Kt = 2), e === null) return !0;
    s = Qe(s, n), n = e;
    do {
      switch (n.tag) {
        case 3:
          return n.flags |= 65536, t = o & -o, n.lanes |= t, t = Mu(n.stateNode, s, t), lu(n, t), !1;
        case 1:
          if (e = n.type, c = n.stateNode, (n.flags & 128) === 0 && (typeof e.getDerivedStateFromError == "function" || c !== null && typeof c.componentDidCatch == "function" && (Aa === null || !Aa.has(c))))
            return n.flags |= 65536, o &= -o, n.lanes |= o, o = o0(o), c0(
              o,
              t,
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
  var Cu = Error(r(461)), te = !1;
  function ae(t, e, n, s) {
    e.child = t === null ? hp(e, null, n, s) : ii(
      e,
      t.child,
      n,
      s
    );
  }
  function u0(t, e, n, s, o) {
    n = n.render;
    var c = e.ref;
    if ("ref" in s) {
      var p = {};
      for (var b in s)
        b !== "ref" && (p[b] = s[b]);
    } else p = s;
    return Ia(e), s = hu(
      t,
      e,
      n,
      p,
      c,
      o
    ), b = mu(), t !== null && !te ? (pu(t, e, o), In(t, e, o)) : (xt && b && br(e), e.flags |= 1, ae(t, e, s, o), e.child);
  }
  function f0(t, e, n, s, o) {
    if (t === null) {
      var c = n.type;
      return typeof c == "function" && !Zc(c) && c.defaultProps === void 0 && n.compare === null ? (e.tag = 15, e.type = c, d0(
        t,
        e,
        c,
        s,
        o
      )) : (t = yr(
        n.type,
        null,
        s,
        e,
        e.mode,
        o
      ), t.ref = e.ref, t.return = e, e.child = t);
    }
    if (c = t.child, !Bu(t, o)) {
      var p = c.memoizedProps;
      if (n = n.compare, n = n !== null ? n : Ys, n(p, s) && t.ref === e.ref)
        return In(t, e, o);
    }
    return e.flags |= 1, t = Kn(c, s), t.ref = e.ref, t.return = e, e.child = t;
  }
  function d0(t, e, n, s, o) {
    if (t !== null) {
      var c = t.memoizedProps;
      if (Ys(c, s) && t.ref === e.ref)
        if (te = !1, e.pendingProps = s = c, Bu(t, o))
          (t.flags & 131072) !== 0 && (te = !0);
        else
          return e.lanes = t.lanes, In(t, e, o);
    }
    return zu(
      t,
      e,
      n,
      s,
      o
    );
  }
  function h0(t, e, n, s) {
    var o = s.children, c = t !== null ? t.memoizedState : null;
    if (t === null && e.stateNode === null && (e.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), s.mode === "hidden") {
      if ((e.flags & 128) !== 0) {
        if (c = c !== null ? c.baseLanes | n : n, t !== null) {
          for (s = e.child = t.child, o = 0; s !== null; )
            o = o | s.lanes | s.childLanes, s = s.sibling;
          s = o & ~c;
        } else s = 0, e.child = null;
        return m0(
          t,
          e,
          c,
          n,
          s
        );
      }
      if ((n & 536870912) !== 0)
        e.memoizedState = { baseLanes: 0, cachePool: null }, t !== null && Nr(
          e,
          c !== null ? c.cachePool : null
        ), c !== null ? gp(e, c) : ou(), vp(e);
      else
        return s = e.lanes = 536870912, m0(
          t,
          e,
          c !== null ? c.baseLanes | n : n,
          n,
          s
        );
    } else
      c !== null ? (Nr(e, c.cachePool), gp(e, c), Sa(), e.memoizedState = null) : (t !== null && Nr(e, null), ou(), Sa());
    return ae(t, e, o, n), e.child;
  }
  function al(t, e) {
    return t !== null && t.tag === 22 || e.stateNode !== null || (e.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), e.sibling;
  }
  function m0(t, e, n, s, o) {
    var c = nu();
    return c = c === null ? null : { parent: Wt._currentValue, pool: c }, e.memoizedState = {
      baseLanes: n,
      cachePool: c
    }, t !== null && Nr(e, null), ou(), vp(e), t !== null && Wa(t, e, s, !0), e.childLanes = o, null;
  }
  function Yr(t, e) {
    return e = Gr(
      { mode: e.mode, children: e.children },
      t.mode
    ), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function p0(t, e, n) {
    return ii(e, t.child, null, n), t = Yr(e, e.pendingProps), t.flags |= 2, Be(e), e.memoizedState = null, t;
  }
  function n2(t, e, n) {
    var s = e.pendingProps, o = (e.flags & 128) !== 0;
    if (e.flags &= -129, t === null) {
      if (xt) {
        if (s.mode === "hidden")
          return t = Yr(e, s), e.lanes = 536870912, t.memoizedState = { baseLanes: 0, cachePool: null }, al(null, t);
        if (uu(e), (t = qt) ? (t = qg(
          t,
          Fe
        ), t = t !== null && t.data === "&" ? t : null, t !== null && (e.memoizedState = {
          dehydrated: t,
          treeContext: da !== null ? { id: An, overflow: En } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = Wm(t), n.return = e, e.child = n, re = e, qt = null)) : t = null, t === null) throw ma(e);
        return e.lanes = 536870912, null;
      }
      return Yr(e, s);
    }
    var c = t.memoizedState;
    if (c !== null) {
      var p = c.dehydrated;
      if (uu(e), o)
        if (e.flags & 256)
          e.flags &= -257, e = p0(
            t,
            e,
            n
          );
        else if (e.memoizedState !== null)
          e.child = t.child, e.flags |= 128, e = null;
        else throw Error(r(558));
      else if (te || Wa(t, e, n, !1), o = (n & t.childLanes) !== 0, te || o) {
        if (ba.current === null) {
          if (s = Ut, s !== null && (p = em(s, n), p !== 0 && p !== c.retryLane))
            throw c.retryLane = p, Qa(t, p), Ce(s, t, p), Cu;
          oo();
        }
        e = p0(
          t,
          e,
          n
        );
      } else
        t = c.treeContext, qt = Ie(p.nextSibling), re = e, xt = !0, ha = null, Fe = !1, t !== null && ep(e, t), e = Yr(e, s), e.flags |= 134221824;
      return e;
    }
    return t = Kn(t.child, {
      mode: s.mode,
      children: s.children
    }), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function Xi(t, e) {
    var n = e.ref;
    if (n === null)
      t !== null && t.ref !== null && (e.flags |= 4194816);
    else {
      if (typeof n != "function" && typeof n != "object")
        throw Error(r(284));
      (t === null || t.ref !== n) && (e.flags |= 4194816);
    }
  }
  function zu(t, e, n, s, o) {
    return Ia(e), n = hu(
      t,
      e,
      n,
      s,
      void 0,
      o
    ), s = mu(), t !== null && !te ? (pu(t, e, o), In(t, e, o)) : (xt && s && br(e), e.flags |= 1, ae(t, e, n, o), e.child);
  }
  function g0(t, e, n, s, o, c) {
    return Ia(e), e.updateQueue = null, n = xp(
      e,
      s,
      n,
      o
    ), yp(t), s = mu(), t !== null && !te ? (pu(t, e, c), In(t, e, c)) : (xt && s && br(e), e.flags |= 1, ae(t, e, n, c), e.child);
  }
  function v0(t, e, n, s, o) {
    if (Ia(e), e.stateNode === null) {
      var c = Di, p = n.contextType;
      typeof p == "object" && p !== null && (c = he(p)), c = new n(s, c), e.memoizedState = c.state !== null && c.state !== void 0 ? c.state : null, c.updater = _u, e.stateNode = c, c._reactInternals = e, c = e.stateNode, c.props = s, c.state = e.memoizedState, c.refs = {}, iu(e), p = n.contextType, c.context = typeof p == "object" && p !== null ? he(p) : Di, c.state = e.memoizedState, p = n.getDerivedStateFromProps, typeof p == "function" && (Eu(
        e,
        n,
        p,
        s
      ), c.state = e.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof c.getSnapshotBeforeUpdate == "function" || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (p = c.state, typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount(), p !== c.state && _u.enqueueReplaceState(c, c.state, null), Ws(e, s, c, o), Fs(), c.state = e.memoizedState), typeof c.componentDidMount == "function" && (e.flags |= 4194308), s = !0;
    } else if (t === null) {
      c = e.stateNode;
      var b = e.memoizedProps, S = li(n, b);
      c.props = S;
      var M = c.context, R = n.contextType;
      p = Di, typeof R == "object" && R !== null && (p = he(R));
      var B = n.getDerivedStateFromProps;
      R = typeof B == "function" || typeof c.getSnapshotBeforeUpdate == "function", b = e.pendingProps !== b, R || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (b || M !== p) && a0(
        e,
        c,
        s,
        p
      ), va = !1;
      var E = e.memoizedState;
      c.state = E, Ws(e, s, c, o), Fs(), M = e.memoizedState, b || E !== M || va ? (typeof B == "function" && (Eu(
        e,
        n,
        B,
        s
      ), M = e.memoizedState), (S = va || n0(
        e,
        n,
        S,
        s,
        E,
        M,
        p
      )) ? (R || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount()), typeof c.componentDidMount == "function" && (e.flags |= 4194308)) : (typeof c.componentDidMount == "function" && (e.flags |= 4194308), e.memoizedProps = s, e.memoizedState = M), c.props = s, c.state = M, c.context = p, s = S) : (typeof c.componentDidMount == "function" && (e.flags |= 4194308), s = !1);
    } else {
      c = e.stateNode, su(t, e), p = e.memoizedProps, R = li(n, p), c.props = R, B = e.pendingProps, E = c.context, M = n.contextType, S = Di, typeof M == "object" && M !== null && (S = he(M)), b = n.getDerivedStateFromProps, (M = typeof b == "function" || typeof c.getSnapshotBeforeUpdate == "function") || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (p !== B || E !== S) && a0(
        e,
        c,
        s,
        S
      ), va = !1, E = e.memoizedState, c.state = E, Ws(e, s, c, o), Fs();
      var D = e.memoizedState;
      p !== B || E !== D || va || t !== null && t.dependencies !== null && Tr(t.dependencies) ? (typeof b == "function" && (Eu(
        e,
        n,
        b,
        s
      ), D = e.memoizedState), (R = va || n0(
        e,
        n,
        R,
        s,
        E,
        D,
        S
      ) || t !== null && t.dependencies !== null && Tr(t.dependencies)) ? (M || typeof c.UNSAFE_componentWillUpdate != "function" && typeof c.componentWillUpdate != "function" || (typeof c.componentWillUpdate == "function" && c.componentWillUpdate(s, D, S), typeof c.UNSAFE_componentWillUpdate == "function" && c.UNSAFE_componentWillUpdate(
        s,
        D,
        S
      )), typeof c.componentDidUpdate == "function" && (e.flags |= 4), typeof c.getSnapshotBeforeUpdate == "function" && (e.flags |= 1024)) : (typeof c.componentDidUpdate != "function" || p === t.memoizedProps && E === t.memoizedState || (e.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || p === t.memoizedProps && E === t.memoizedState || (e.flags |= 1024), e.memoizedProps = s, e.memoizedState = D), c.props = s, c.state = D, c.context = S, s = R) : (typeof c.componentDidUpdate != "function" || p === t.memoizedProps && E === t.memoizedState || (e.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || p === t.memoizedProps && E === t.memoizedState || (e.flags |= 1024), s = !1);
    }
    return c = s, Xi(t, e), s = (e.flags & 128) !== 0, c || s ? (c = e.stateNode, n = s && typeof n.getDerivedStateFromError != "function" ? null : c.render(), e.flags |= 1, t !== null && s ? (e.child = ii(
      e,
      t.child,
      null,
      o
    ), e.child = ii(
      e,
      null,
      n,
      o
    )) : ae(t, e, n, o), e.memoizedState = c.state, t = e.child) : t = In(
      t,
      e,
      o
    ), t;
  }
  function y0(t, e, n, s) {
    return Ja(), e.flags |= 256, ae(t, e, n, s), e.child;
  }
  var Ou = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function Du(t) {
    return { baseLanes: t, cachePool: rp() };
  }
  function Ru(t, e, n) {
    return t = t !== null ? t.childLanes & ~n : 0, e && (t |= Ye), t;
  }
  function x0(t, e, n) {
    var s = e.pendingProps, o = !1, c = (e.flags & 128) !== 0, p;
    if ((p = c) || (p = t !== null && t.memoizedState === null ? !1 : (pe.current & 2) !== 0), p && (o = !0, e.flags &= -129), p = (e.flags & 32) !== 0, e.flags &= -33, t === null) {
      if (xt) {
        if (o ? wa(e) : Sa(), (t = qt) ? (t = qg(
          t,
          Fe
        ), t = t !== null && t.data !== "&" ? t : null, t !== null && (e.memoizedState = {
          dehydrated: t,
          treeContext: da !== null ? { id: An, overflow: En } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = Wm(t), n.return = e, e.child = n, re = e, qt = null)) : t = null, t === null) throw ma(e);
        return Rf(t) ? e.lanes = 32 : e.lanes = 536870912, null;
      }
      return c = s.children, s = s.fallback, o ? (Sa(), o = e.mode, c = Gr(
        { mode: "hidden", children: c },
        o
      ), s = Pa(
        s,
        o,
        n,
        null
      ), c.return = e, s.return = e, c.sibling = s, e.child = c, s = e.child, s.memoizedState = Du(n), s.childLanes = Ru(
        t,
        p,
        n
      ), e.memoizedState = Ou, al(null, s)) : (wa(e), Vu(e, c));
    }
    var b = t.memoizedState;
    if (b !== null) {
      var S = b.dehydrated;
      if (S !== null)
        return a2(
          t,
          e,
          c,
          p,
          s,
          S,
          b,
          n
        );
    }
    return o ? (Sa(), o = s.fallback, c = e.mode, b = t.child, S = b.sibling, s = Kn(b, {
      mode: "hidden",
      children: s.children
    }), s.subtreeFlags = b.subtreeFlags & 1206910976, S !== null ? o = Kn(S, o) : (o = Pa(
      o,
      c,
      n,
      null
    ), o.flags |= 2), o.return = e, s.return = e, s.sibling = o, e.child = s, al(null, s), s = e.child, o = t.child.memoizedState, o === null ? o = Du(n) : (c = o.cachePool, c !== null ? (b = Wt._currentValue, c = c.parent !== b ? { parent: b, pool: b } : c) : c = rp(), o = {
      baseLanes: o.baseLanes | n,
      cachePool: c
    }), s.memoizedState = o, s.childLanes = Ru(
      t,
      p,
      n
    ), e.memoizedState = Ou, al(t.child, s)) : (wa(e), n = t.child, t = n.sibling, n = Kn(n, {
      mode: "visible",
      children: s.children
    }), n.return = e, n.sibling = null, t !== null && (p = e.deletions, p === null ? (e.deletions = [t], e.flags |= 16) : p.push(t)), e.child = n, e.memoizedState = null, n);
  }
  function Vu(t, e) {
    return e = Gr(
      { mode: "visible", children: e },
      t.mode
    ), e.return = t, t.child = e;
  }
  function Gr(t, e) {
    return t = Ae(22, t, null, e), t.lanes = 0, t;
  }
  function Xr(t, e, n) {
    return ii(e, t.child, null, n), t = Vu(
      e,
      e.pendingProps.children
    ), t.flags |= 2, e.memoizedState = null, t;
  }
  function a2(t, e, n, s, o, c, p, b) {
    if (n)
      return e.flags & 256 ? (wa(e), e.flags &= -257, Xr(
        t,
        e,
        b
      )) : e.memoizedState !== null ? (Sa(), e.child = t.child, e.flags |= 128, null) : (Sa(), c = o.fallback, p = e.mode, o = Gr(
        { mode: "visible", children: o.children },
        p
      ), c = Pa(
        c,
        p,
        b,
        null
      ), c.flags |= 2, o.return = e, c.return = e, o.sibling = c, e.child = o, ii(e, t.child, null, b), o = e.child, o.memoizedState = Du(b), o.childLanes = Ru(
        t,
        s,
        b
      ), e.memoizedState = Ou, al(null, o));
    if (wa(e), Rf(c)) {
      if (s = c.nextSibling && c.nextSibling.dataset, s) var S = s.dgst;
      return s = S, s !== "" && (o = Error(r(419)), o.stack = "", o.digest = s, $s({ value: o, source: null, stack: null })), Xr(
        t,
        e,
        b
      );
    }
    if (te || Wa(t, e, b, !1), s = (b & t.childLanes) !== 0, te || s) {
      if (ba.current !== null)
        return Xr(
          t,
          e,
          b
        );
      if (s = Ut, s !== null && (o = em(
        s,
        b
      ), o !== 0 && o !== p.retryLane))
        throw p.retryLane = o, Qa(t, o), Ce(s, t, o), Cu;
      return Df(c) || oo(), Xr(
        t,
        e,
        b
      );
    }
    return Df(c) ? (e.flags |= 192, e.child = t.child, null) : (t = p.treeContext, qt = Ie(c.nextSibling), re = e, xt = !0, ha = null, Fe = !1, t !== null && ep(e, t), e = Vu(
      e,
      o.children
    ), e.flags |= 134221824, e);
  }
  function b0(t, e, n) {
    t.lanes |= e;
    var s = t.alternate;
    s !== null && (s.lanes |= e), Sr(t.return, e, n);
  }
  function w0(t) {
    for (var e = null; t !== null; ) {
      var n = t.alternate;
      n !== null && Cr(n) === null && (e = t), t = t.sibling;
    }
    return e;
  }
  function $r(t, e, n, s, o, c) {
    var p = t.memoizedState;
    p === null ? t.memoizedState = {
      isBackwards: e,
      rendering: null,
      renderingStartTime: 0,
      last: s,
      tail: n,
      tailMode: o,
      treeForkCount: c
    } : (p.isBackwards = e, p.rendering = null, p.renderingStartTime = 0, p.last = s, p.tail = n, p.tailMode = o, p.treeForkCount = c);
  }
  function Lu(t) {
    var e = t.child;
    for (t.child = null; e !== null; ) {
      var n = e.sibling;
      e.sibling = t.child, t.child = e, e = n;
    }
  }
  function Uu(t, e, n) {
    var s = e.pendingProps, o = s.revealOrder, c = s.tail;
    s = s.children;
    var p = pe.current;
    if (e.flags & 128)
      return Is(e, p), null;
    var b = (p & 2) !== 0;
    if (b ? (p = p & 1 | 2, e.flags |= 128) : p &= 1, Is(e, p), o === "backwards" && t !== null ? (Lu(t), ae(t, e, s, n), Lu(t)) : ae(t, e, s, n), s = xt ? Xs : 0, !b && t !== null && (t.flags & 128) !== 0)
      t: for (t = e.child; t !== null; ) {
        if (t.tag === 13)
          t.memoizedState !== null && b0(t, n, e);
        else if (t.tag === 19)
          b0(t, n, e);
        else if (t.child !== null) {
          t.child.return = t, t = t.child;
          continue;
        }
        if (t === e) break t;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === e)
            break t;
          t = t.return;
        }
        t.sibling.return = t.return, t = t.sibling;
      }
    switch (o) {
      case "backwards":
        n = w0(e.child), n === null ? (o = e.child, e.child = null) : (o = n.sibling, n.sibling = null, Lu(e)), $r(
          e,
          !0,
          o,
          null,
          c,
          s
        );
        break;
      case "unstable_legacy-backwards":
        for (n = null, o = e.child, e.child = null; o !== null; ) {
          if (t = o.alternate, t !== null && Cr(t) === null) {
            e.child = o;
            break;
          }
          t = o.sibling, o.sibling = n, n = o, o = t;
        }
        $r(
          e,
          !0,
          n,
          null,
          c,
          s
        );
        break;
      case "together":
        $r(
          e,
          !1,
          null,
          null,
          void 0,
          s
        );
        break;
      case "independent":
        e.memoizedState = null;
        break;
      default:
        n = w0(e.child), n === null ? (o = e.child, e.child = null) : (o = n.sibling, n.sibling = null), $r(
          e,
          !1,
          o,
          n,
          c,
          s
        );
    }
    return e.child;
  }
  function S0(t, e, n) {
    var s = e.pendingProps;
    return pa(e, e.type, s.value), ae(t, e, s.children, n), e.child;
  }
  function In(t, e, n) {
    if (t !== null && (e.dependencies = t.dependencies), ka |= e.lanes, (n & e.childLanes) === 0)
      if (t !== null) {
        if (Wa(
          t,
          e,
          n,
          !1
        ), (n & e.childLanes) === 0)
          return null;
      } else return null;
    if (t !== null && e.child !== t.child)
      throw Error(r(153));
    if (e.child !== null) {
      for (t = e.child, n = Kn(t, t.pendingProps), e.child = n, n.return = e; t.sibling !== null; )
        t = t.sibling, n = n.sibling = Kn(t, t.pendingProps), n.return = e;
      n.sibling = null;
    }
    return e.child;
  }
  function Bu(t, e) {
    return (t.lanes & e) !== 0 ? !0 : (t = t.dependencies, !!(t !== null && Tr(t)));
  }
  function i2(t, e, n) {
    switch (e.tag) {
      case 3:
        Jl(e, e.stateNode.containerInfo), pa(e, Wt, t.memoizedState.cache), Ja();
        break;
      case 27:
      case 5:
        dc(e);
        break;
      case 4:
        Jl(e, e.stateNode.containerInfo);
        break;
      case 10:
        pa(
          e,
          e.type,
          e.memoizedProps.value
        );
        break;
      case 31:
        if (e.memoizedState !== null)
          return e.flags |= 128, uu(e), null;
        break;
      case 13:
        var s = e.memoizedState;
        if (s !== null) {
          if (s.dehydrated !== null)
            return wa(e), e.flags |= 128, null;
          s = Wa(
            t,
            e,
            n,
            !1
          );
          var o = e.child.childLanes;
          return s || (n & o) !== 0 ? x0(t, e, n) : (wa(e), t = In(
            t,
            e,
            n
          ), t !== null ? t.sibling : null);
        }
        wa(e);
        break;
      case 19:
        if (e.flags & 128)
          return Uu(
            t,
            e,
            n
          );
        if (o = (t.flags & 128) !== 0, s = (n & e.childLanes) !== 0, s || (Wa(
          t,
          e,
          n,
          !1
        ), s = (n & e.childLanes) !== 0), o) {
          if (s)
            return Uu(
              t,
              e,
              n
            );
          e.flags |= 128;
        }
        if (o = e.memoizedState, o !== null && (o.rendering = null, o.tail = null, o.lastEffect = null), Is(e, pe.current), s) break;
        return null;
      case 22:
        return e.lanes = 0, h0(
          t,
          e,
          n,
          e.pendingProps
        );
      case 24:
        pa(e, Wt, t.memoizedState.cache);
    }
    return In(t, e, n);
  }
  function T0(t, e, n) {
    if (t !== null)
      if (t.memoizedProps !== e.pendingProps)
        te = !0;
      else {
        if (!Bu(t, n) && (e.flags & 128) === 0)
          return te = !1, i2(
            t,
            e,
            n
          );
        te = (t.flags & 131072) !== 0;
      }
    else
      te = !1, xt && (e.flags & 1048576) !== 0 && tp(e, Xs, e.index);
    switch (e.lanes = 0, e.tag) {
      case 16:
        t: {
          var s = e.pendingProps;
          if (t = ni(e.elementType), e.type = t, typeof t == "function")
            Zc(t) ? (s = li(t, s), e.tag = 1, e = v0(
              null,
              e,
              t,
              s,
              n
            )) : (e.tag = 0, e = zu(
              null,
              e,
              t,
              s,
              n
            ));
          else {
            if (t != null) {
              var o = t.$$typeof;
              if (o === X) {
                e.tag = 11, e = u0(
                  null,
                  e,
                  t,
                  s,
                  n
                );
                break t;
              } else if (o === mt) {
                e.tag = 14, e = f0(
                  null,
                  e,
                  t,
                  s,
                  n
                );
                break t;
              } else if (o === Ct) {
                e.tag = 10, e.type = t, e = S0(
                  null,
                  e,
                  n
                );
                break t;
              }
            }
            throw e = At(t) || t, Error(r(306, e, ""));
          }
        }
        return e;
      case 0:
        return zu(
          t,
          e,
          e.type,
          e.pendingProps,
          n
        );
      case 1:
        return s = e.type, o = li(
          s,
          e.pendingProps
        ), v0(
          t,
          e,
          s,
          o,
          n
        );
      case 3:
        t: {
          if (Jl(
            e,
            e.stateNode.containerInfo
          ), t === null) throw Error(r(387));
          s = e.pendingProps;
          var c = e.memoizedState;
          o = c.element, su(t, e), Ws(e, s, null, n);
          var p = e.memoizedState;
          if (s = p.cache, pa(e, Wt, s), s !== c.cache && Ic(
            e,
            [Wt],
            n,
            !0
          ), Fs(), s = p.element, c.isDehydrated)
            if (c = {
              element: s,
              isDehydrated: !1,
              cache: p.cache
            }, e.updateQueue.baseState = c, e.memoizedState = c, e.flags & 256) {
              e = y0(
                t,
                e,
                s,
                n
              );
              break t;
            } else if (s !== o) {
              o = Qe(
                Error(r(424)),
                e
              ), $s(o), e = y0(
                t,
                e,
                s,
                n
              );
              break t;
            } else
              for (t = e.stateNode.containerInfo, t.nodeType === 9 ? t = t.body : t = t.nodeName === "HTML" ? t.ownerDocument.body : t, qt = Ie(t.firstChild), re = e, xt = !0, ha = null, Fe = !0, n = hp(
                e,
                null,
                s,
                n
              ), e.child = n; n; )
                n.flags = n.flags & -3 | 134221824, n = n.sibling;
          else {
            if (Ja(), s === o) {
              e = In(
                t,
                e,
                n
              );
              break t;
            }
            ae(t, e, s, n);
          }
          e = e.child;
        }
        return e;
      case 26:
        return Xi(t, e), t === null ? (n = Qg(
          e.type,
          null,
          e.pendingProps,
          null
        )) ? e.memoizedState = n : xt || (e.stateNode = Ag(
          e.type,
          e.pendingProps,
          ra.current,
          e
        )) : e.memoizedState = Qg(
          e.type,
          t.memoizedProps,
          e.pendingProps,
          t.memoizedState
        ), null;
      case 27:
        return dc(e), t === null && xt && (s = e.stateNode = Xg(
          e.type,
          e.pendingProps,
          ra.current
        ), re = e, Fe = !0, o = qt, Ma(e.type) ? (Vf = o, qt = Ie(s.firstChild)) : qt = o), ae(
          t,
          e,
          e.pendingProps.children,
          n
        ), Xi(t, e), t === null && (e.flags |= 4194304), e.child;
      case 5:
        return t === null && xt && ((o = s = qt) && (s = W2(
          s,
          e.type,
          e.pendingProps,
          Fe
        ), s !== null ? (e.stateNode = s, re = e, qt = Ie(s.firstChild), Fe = !1, o = !0) : o = !1), o || ma(e)), dc(e), o = e.type, c = e.pendingProps, p = t !== null ? t.memoizedProps : null, s = c.children, Af(o, c) ? s = null : p !== null && Af(o, p) && (e.flags |= 32), e.memoizedState !== null && (o = hu(
          t,
          e,
          Kw,
          null,
          null,
          n
        ), os._currentValue = o), Xi(t, e), ae(t, e, s, n), e.child;
      case 6:
        return t === null && xt && ((t = n = qt) && (n = I2(
          n,
          e.pendingProps,
          Fe
        ), n !== null ? (e.stateNode = n, re = e, qt = null, t = !0) : t = !1), t || ma(e)), null;
      case 13:
        return x0(t, e, n);
      case 4:
        return Jl(
          e,
          e.stateNode.containerInfo
        ), s = e.pendingProps, t === null ? e.child = ii(
          e,
          null,
          s,
          n
        ) : ae(t, e, s, n), e.child;
      case 11:
        return u0(
          t,
          e,
          e.type,
          e.pendingProps,
          n
        );
      case 7:
        return s = e.pendingProps, Xi(t, e), ae(t, e, s, n), e.child;
      case 8:
        return ae(
          t,
          e,
          e.pendingProps.children,
          n
        ), e.child;
      case 12:
        return ae(
          t,
          e,
          e.pendingProps.children,
          n
        ), e.child;
      case 10:
        return S0(t, e, n);
      case 9:
        return o = e.type._context, s = e.pendingProps.children, Ia(e), o = he(o), s = s(o), e.flags |= 1, ae(t, e, s, n), e.child;
      case 14:
        return f0(
          t,
          e,
          e.type,
          e.pendingProps,
          n
        );
      case 15:
        return d0(
          t,
          e,
          e.type,
          e.pendingProps,
          n
        );
      case 19:
        return Uu(t, e, n);
      case 31:
        return n2(t, e, n);
      case 22:
        return h0(
          t,
          e,
          n,
          e.pendingProps
        );
      case 24:
        return Ia(e), s = he(Wt), t === null ? (o = nu(), o === null && (o = Ut, c = tu(), o.pooledCache = c, c.refCount++, c !== null && (o.pooledCacheLanes |= n), o = c), e.memoizedState = { parent: s, cache: o }, iu(e), pa(e, Wt, o)) : ((t.lanes & n) !== 0 && (su(t, e), Ws(e, null, null, n), Fs()), o = t.memoizedState, c = e.memoizedState, o.parent !== s ? (o = { parent: s, cache: s }, e.memoizedState = o, e.lanes === 0 && (e.memoizedState = e.updateQueue.baseState = o), pa(e, Wt, s)) : (s = c.cache, pa(e, Wt, s), s !== o.cache && Ic(
          e,
          [Wt],
          n,
          !0
        ))), ae(
          t,
          e,
          e.pendingProps.children,
          n
        ), e.child;
      case 30:
        return e.stateNode === null && (e.stateNode = {
          autoName: null,
          paired: null,
          clones: null,
          ref: null
        }), s = e.pendingProps, s.name != null && s.name !== "auto" ? e.flags |= t === null ? 18882560 : 18874368 : xt && br(e), t !== null && t.memoizedProps.name !== s.name ? e.flags |= 4194816 : Xi(t, e), ae(t, e, s.children, n), e.child;
      case 29:
        throw e.pendingProps;
    }
    throw Error(r(156, e.tag));
  }
  function ta(t) {
    t.flags |= 4;
  }
  function Hu(t, e, n, s, o) {
    var c;
    if ((c = (t.mode & 32) !== 0) && (c = n === null ? Wg(e, s) : Wg(e, s) && (s.src !== n.src || s.srcSet !== n.srcSet)), c) {
      if (t.flags |= 16777216, (o & 335544128) === o)
        if (t.stateNode.complete) t.flags |= 8192;
        else if (ig()) t.flags |= 8192;
        else
          throw ai = Ar, au;
    } else t.flags &= -16777217;
  }
  function j0(t, e) {
    if (e.type !== "stylesheet" || (e.state.loading & 4) !== 0)
      t.flags &= -16777217;
    else if (t.flags |= 16777216, !Ig(e))
      if (ig()) t.flags |= 8192;
      else
        throw ai = Ar, au;
  }
  function Zr(t, e) {
    e !== null && (t.flags |= 4), t.flags & 16384 && (e = t.tag !== 22 ? Wh() : 536870912, t.lanes |= e, Pi |= e);
  }
  function il(t, e) {
    if (!xt)
      switch (t.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var n = t.tail, s = null; n !== null; )
            n.alternate !== null && (s = n), n = n.sibling;
          s === null ? e || t.tail === null ? t.tail = null : t.tail.sibling = null : s.sibling = null;
          break;
        default:
          for (e = t.tail, n = null; e !== null; )
            e.alternate !== null && (n = e), e = e.sibling;
          n === null ? t.tail = null : n.sibling = null;
      }
  }
  function Yt(t) {
    var e = t.alternate !== null && t.alternate.child === t.child, n = 0, s = 0;
    if (e)
      for (var o = t.child; o !== null; )
        n |= o.lanes | o.childLanes, s |= o.subtreeFlags & 1206910976, s |= o.flags & 1206910976, o.return = t, o = o.sibling;
    else
      for (o = t.child; o !== null; )
        n |= o.lanes | o.childLanes, s |= o.subtreeFlags, s |= o.flags, o.return = t, o = o.sibling;
    return t.subtreeFlags |= s, t.childLanes = n, e;
  }
  function s2(t, e, n) {
    var s = e.pendingProps;
    switch (Pc(e), e.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return Yt(e), null;
      case 1:
        return Yt(e), null;
      case 3:
        return n = e.stateNode, s = null, t !== null && (s = t.memoizedState.cache), e.memoizedState.cache !== s && (e.flags |= 2048), Jn(Wt), wi(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (t === null || t.child === null) && (Li(e) ? ta(e) : t === null || t.memoizedState.isDehydrated && (e.flags & 256) === 0 || (e.flags |= 1024, Fc())), Yt(e), null;
      case 26:
        var o = e.type, c = e.memoizedState;
        return t === null ? (ta(e), c !== null ? (Yt(e), j0(e, c)) : (Yt(e), Hu(
          e,
          o,
          null,
          s,
          n
        ))) : c ? c !== t.memoizedState ? (ta(e), Yt(e), j0(e, c)) : (Yt(e), e.flags &= -16777217) : (t = t.memoizedProps, t !== s && ta(e), Yt(e), Hu(
          e,
          o,
          t,
          s,
          n
        )), null;
      case 27:
        if (Fl(e), n = ra.current, o = e.type, t !== null && e.stateNode != null)
          t.memoizedProps !== s && ta(e);
        else {
          if (!s) {
            if (e.stateNode === null)
              throw Error(r(166));
            return Yt(e), e.subtreeFlags &= -33554433, null;
          }
          t = Nn.current, Li(e) ? np(e) : (t = Xg(o, s, n), e.stateNode = t, ta(e));
        }
        return Yt(e), e.subtreeFlags &= -33554433, null;
      case 5:
        if (Fl(e), o = e.type, t !== null && e.stateNode != null)
          t.memoizedProps !== s && ta(e);
        else {
          if (!s) {
            if (e.stateNode === null)
              throw Error(r(166));
            return Yt(e), e.subtreeFlags &= -33554433, null;
          }
          if (c = Nn.current, Li(e))
            np(e);
          else {
            var p = pl(
              ra.current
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
            c[de] = e, c[ke] = s;
            t: for (p = e.child; p !== null; ) {
              if (p.tag === 5 || p.tag === 6)
                c.appendChild(p.stateNode);
              else if (p.tag !== 4 && p.tag !== 27 && p.child !== null) {
                p.child.return = p, p = p.child;
                continue;
              }
              if (p === e) break t;
              for (; p.sibling === null; ) {
                if (p.return === null || p.return === e)
                  break t;
                p = p.return;
              }
              p.sibling.return = p.return, p = p.sibling;
            }
            e.stateNode = c;
            t: switch (ve(c, o, s), o) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                s = !!s.autoFocus;
                break t;
              case "img":
                s = !0;
                break t;
              default:
                s = !1;
            }
            s && ta(e);
          }
        }
        return Yt(e), e.subtreeFlags &= -33554433, Hu(
          e,
          e.type,
          t === null ? null : t.memoizedProps,
          e.pendingProps,
          n
        ), null;
      case 6:
        if (t && e.stateNode != null)
          t.memoizedProps !== s && ta(e);
        else {
          if (typeof s != "string" && e.stateNode === null)
            throw Error(r(166));
          if (t = ra.current, Li(e)) {
            if (t = e.stateNode, n = e.memoizedProps, s = null, o = re, o !== null)
              switch (o.tag) {
                case 27:
                case 5:
                  s = o.memoizedProps;
              }
            t[de] = e, t = !!(t.nodeValue === n || s !== null && s.suppressHydrationWarning === !0 || Tg(t.nodeValue, n)), t || ma(e, !0);
          } else
            t = pl(t).createTextNode(
              s
            ), t[de] = e, e.stateNode = t;
        }
        return Yt(e), null;
      case 31:
        if (n = e.memoizedState, t === null || t.memoizedState !== null) {
          if (s = Li(e), n !== null) {
            if (t === null) {
              if (!s) throw Error(r(318));
              if (t = e.memoizedState, t = t !== null ? t.dehydrated : null, !t) throw Error(r(557));
              t[de] = e;
            } else
              Ja(), (e.flags & 128) === 0 && (e.memoizedState = null), e.flags |= 4;
            Yt(e), t = !1;
          } else
            n = Fc(), t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = n), t = !0;
          if (!t)
            return e.flags & 256 ? (Be(e), e) : (Be(e), null);
          if ((e.flags & 128) !== 0)
            throw Error(r(558));
        }
        return Yt(e), null;
      case 13:
        if (s = e.memoizedState, t === null || t.memoizedState !== null && t.memoizedState.dehydrated !== null) {
          if (o = Li(e), s !== null && s.dehydrated !== null) {
            if (t === null) {
              if (!o) throw Error(r(318));
              if (o = e.memoizedState, o = o !== null ? o.dehydrated : null, !o) throw Error(r(317));
              o[de] = e;
            } else
              Ja(), (e.flags & 128) === 0 && (e.memoizedState = null), e.flags |= 4;
            Yt(e), o = !1;
          } else
            o = Fc(), t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = o), o = !0;
          if (!o)
            return e.flags & 256 ? (Be(e), e) : (Be(e), null);
        }
        return Be(e), (e.flags & 128) !== 0 ? (e.lanes = n, e) : (n = s !== null, t = t !== null && t.memoizedState !== null, n && (s = e.child, o = null, s.alternate !== null && s.alternate.memoizedState !== null && s.alternate.memoizedState.cachePool !== null && (o = s.alternate.memoizedState.cachePool.pool), c = null, s.memoizedState !== null && s.memoizedState.cachePool !== null && (c = s.memoizedState.cachePool.pool), c !== o && (s.flags |= 2048)), n !== t && n && (e.child.flags |= 8192), Zr(e, e.updateQueue), Yt(e), null);
      case 4:
        return wi(), t === null && Sf(e.stateNode.containerInfo), e.flags |= 67108864, Yt(e), null;
      case 10:
        return Jn(e.type), Yt(e), null;
      case 19:
        if (fu(e), s = e.memoizedState, s === null) return Yt(e), null;
        if (o = (e.flags & 128) !== 0, c = s.rendering, c === null)
          if (o) il(s, !1);
          else {
            if (Kt !== 0 || t !== null && (t.flags & 128) !== 0)
              for (t = e.child; t !== null; ) {
                if (c = Cr(t), c !== null) {
                  for (e.flags |= 128, il(s, !1), t = c.updateQueue, e.updateQueue = t, Zr(e, t), e.subtreeFlags = 0, t = n, n = e.child; n !== null; )
                    Fm(n, t), n = n.sibling;
                  return Is(
                    e,
                    pe.current & 1 | 2
                  ), xt && Qn(e, s.treeForkCount), e.child;
                }
                t = t.sibling;
              }
            s.tail !== null && De() > io && (e.flags |= 128, o = !0, il(s, !1), e.lanes = 4194304);
          }
        else {
          if (!o)
            if (t = Cr(c), t !== null) {
              if (e.flags |= 128, o = !0, t = t.updateQueue, e.updateQueue = t, Zr(e, t), il(s, !0), s.tail === null && s.tailMode !== "collapsed" && s.tailMode !== "visible" && !c.alternate && !xt)
                return Yt(e), null;
            } else
              2 * De() - s.renderingStartTime > io && n !== 536870912 && (e.flags |= 128, o = !0, il(s, !1), e.lanes = 4194304);
          s.isBackwards ? (c.sibling = e.child, e.child = c) : (t = s.last, t !== null ? t.sibling = c : e.child = c, s.last = c);
        }
        if (s.tail !== null) {
          t = s.tail;
          t: {
            for (n = t; n !== null; ) {
              if (n.alternate !== null) {
                n = !1;
                break t;
              }
              n = n.sibling;
            }
            n = !0;
          }
          return s.rendering = t, s.tail = t.sibling, s.renderingStartTime = De(), t.sibling = null, c = pe.current, c = o ? c & 1 | 2 : c & 1, s.tailMode === "visible" || s.tailMode === "collapsed" || !n || xt ? Is(e, c) : (n = c, Ht(me, e), Ht(pe, n), xe === null && (xe = e)), xt && Qn(e, s.treeForkCount), t;
        }
        return Yt(e), null;
      case 22:
      case 23:
        return Be(e), cu(), s = e.memoizedState !== null, t !== null ? t.memoizedState !== null !== s && (e.flags |= 8192) : s && (e.flags |= 8192), s ? (n & 536870912) !== 0 && (e.flags & 128) === 0 && (Yt(e), e.subtreeFlags & 6 && (e.flags |= 8192)) : Yt(e), n = e.updateQueue, n !== null && Zr(e, n.retryQueue), n = null, t !== null && t.memoizedState !== null && t.memoizedState.cachePool !== null && (n = t.memoizedState.cachePool.pool), s = null, e.memoizedState !== null && e.memoizedState.cachePool !== null && (s = e.memoizedState.cachePool.pool), s !== n && (e.flags |= 2048), t !== null && fe(ei), null;
      case 24:
        return n = null, t !== null && (n = t.memoizedState.cache), e.memoizedState.cache !== n && (e.flags |= 2048), Jn(Wt), Yt(e), null;
      case 25:
        return null;
      case 30:
        return e.flags |= 33554432, Yt(e), null;
    }
    throw Error(r(156, e.tag));
  }
  function l2(t, e) {
    switch (Pc(e), e.tag) {
      case 1:
        return t = e.flags, t & 65536 ? (e.flags = t & -65537 | 128, e) : null;
      case 3:
        return Jn(Wt), wi(), t = e.flags, (t & 65536) !== 0 && (t & 128) === 0 ? (e.flags = t & -65537 | 128, e) : null;
      case 26:
      case 27:
      case 5:
        return Fl(e), null;
      case 31:
        if (e.memoizedState !== null) {
          if (Be(e), e.alternate === null)
            throw Error(r(340));
          Ja();
        }
        return t = e.flags, t & 65536 ? (e.flags = t & -65537 | 128, e) : null;
      case 13:
        if (Be(e), t = e.memoizedState, t !== null && t.dehydrated !== null) {
          if (e.alternate === null)
            throw Error(r(340));
          Ja();
        }
        return t = e.flags, t & 65536 ? (e.flags = t & -65537 | 128, e) : null;
      case 19:
        return fu(e), t = e.flags, t & 65536 ? (e.flags = t & -65537 | 128, t = e.memoizedState, t !== null && (t.rendering = null, t.tail = null), e.flags |= 4, e) : null;
      case 4:
        return wi(), null;
      case 10:
        return Jn(e.type), null;
      case 22:
      case 23:
        return Be(e), cu(), t !== null && fe(ei), t = e.flags, t & 65536 ? (e.flags = t & -65537 | 128, e) : null;
      case 24:
        return Jn(Wt), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function N0(t, e) {
    switch (Pc(e), e.tag) {
      case 3:
        Jn(Wt), wi();
        break;
      case 26:
      case 27:
      case 5:
        Fl(e);
        break;
      case 4:
        wi();
        break;
      case 31:
        e.memoizedState !== null && Be(e);
        break;
      case 13:
        Be(e);
        break;
      case 19:
        fu(e);
        break;
      case 10:
        Jn(e.type);
        break;
      case 22:
      case 23:
        Be(e), cu(), t !== null && fe(ei);
        break;
      case 24:
        Jn(Wt);
    }
  }
  function sl(t, e) {
    try {
      var n = e.updateQueue, s = n !== null ? n.lastEffect : null;
      if (s !== null) {
        var o = s.next;
        n = o;
        do {
          if ((n.tag & t) === t) {
            s = void 0;
            var c = n.create, p = n.inst;
            s = c(), p.destroy = s;
          }
          n = n.next;
        } while (n !== o);
      }
    } catch (b) {
      Dt(e, e.return, b);
    }
  }
  function Ta(t, e, n) {
    try {
      var s = e.updateQueue, o = s !== null ? s.lastEffect : null;
      if (o !== null) {
        var c = o.next;
        s = c;
        do {
          if ((s.tag & t) === t) {
            var p = s.inst, b = p.destroy;
            if (b !== void 0) {
              p.destroy = void 0, o = e;
              var S = n, M = b;
              try {
                M();
              } catch (R) {
                Dt(
                  o,
                  S,
                  R
                );
              }
            }
          }
          s = s.next;
        } while (s !== c);
      }
    } catch (R) {
      Dt(e, e.return, R);
    }
  }
  function k0(t) {
    var e = t.updateQueue;
    if (e !== null) {
      var n = t.stateNode;
      try {
        pp(e, n);
      } catch (s) {
        Dt(t, t.return, s);
      }
    }
  }
  function A0(t, e, n) {
    n.props = li(
      t.type,
      t.memoizedProps
    ), n.state = t.memoizedState;
    try {
      n.componentWillUnmount();
    } catch (s) {
      Dt(t, e, s);
    }
  }
  function _n(t, e) {
    try {
      var n = t.ref;
      if (n !== null) {
        switch (t.tag) {
          case 26:
          case 27:
          case 5:
            var s = t.stateNode;
            break;
          case 30:
            var o = t.stateNode, c = $n(t.memoizedProps, o);
            (o.ref === null || o.ref.name !== c) && (o.ref = Dg(c)), s = o.ref;
            break;
          case 7:
            if (t.stateNode === null) {
              var p = new Xe(t);
              g(
                t.child,
                !1,
                J2,
                p,
                void 0,
                void 0
              ), t.stateNode = p;
            }
            s = t.stateNode;
            break;
          default:
            s = t.stateNode;
        }
        typeof n == "function" ? t.refCleanup = n(s) : n.current = s;
      }
    } catch (b) {
      Dt(t, e, b);
    }
  }
  function ge(t, e) {
    var n = t.ref, s = t.refCleanup;
    if (n !== null)
      if (typeof s == "function")
        try {
          s();
        } catch (o) {
          Dt(t, e, o);
        } finally {
          t.refCleanup = null, t = t.alternate, t != null && (t.refCleanup = null);
        }
      else if (typeof n == "function")
        try {
          n(null);
        } catch (o) {
          Dt(t, e, o);
        }
      else n.current = null;
  }
  function Kr(t, e) {
    if ((t.tag === 5 || t.tag === 27 || t.tag === 6) && t.alternate === null && e !== null)
      for (var n = 0; n < e.length; n++)
        Hg(
          t.stateNode,
          e[n]
        );
  }
  function E0(t) {
    for (var e = t.return; e !== null && (Yu(e) && Hg(t.stateNode, e.stateNode), !qu(e)); )
      e = e.return;
  }
  function ll(t) {
    for (var e = t.return; e !== null && (Yu(e) && F2(t.stateNode, e.stateNode), !qu(e)); )
      e = e.return;
  }
  function qu(t) {
    return t.tag === 5 || t.tag === 3 || t.tag === 27;
  }
  function Yu(t) {
    return t && t.tag === 7 && t.stateNode !== null;
  }
  function Gu(t) {
    var e = t.type, n = t.memoizedProps, s = t.stateNode;
    try {
      t: switch (e) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          n.autoFocus && s.focus();
          break t;
        case "img":
          n.src ? s.src = n.src : n.srcSet && (s.srcset = n.srcSet);
      }
    } catch (o) {
      Dt(t, t.return, o);
    }
  }
  function Xu(t, e, n) {
    try {
      var s = t.stateNode;
      z2(s, t.type, n, e), s[ke] = e;
    } catch (o) {
      Dt(t, t.return, o);
    }
  }
  function _0(t) {
    return t.tag === 5 || t.tag === 3 || t.tag === 26 || t.tag === 27 && Ma(t.type) || t.tag === 4;
  }
  function $u(t) {
    t: for (; ; ) {
      for (; t.sibling === null; ) {
        if (t.return === null || _0(t.return)) return null;
        t = t.return;
      }
      for (t.sibling.return = t.return, t = t.sibling; t.tag !== 5 && t.tag !== 6 && t.tag !== 18; ) {
        if (t.tag === 27 && Ma(t.type) || t.flags & 2 || t.child === null || t.tag === 4) continue t;
        t.child.return = t, t = t.child;
      }
      if (!(t.flags & 2)) return t.stateNode;
    }
  }
  function Zu(t, e, n, s) {
    var o = t.tag;
    if (o === 5 || o === 6)
      o = t.stateNode, e ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(o, e) : (e = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, e.appendChild(o), n = n._reactRootContainer, n != null || e.onclick !== null || (e.onclick = kn)), Kr(t, s), Et = !0;
    else if (o !== 4 && (o === 27 && (Kr(t, s), s = null, Ma(t.type) && (n = t.stateNode, e = null)), t = t.child, t !== null))
      for (Zu(
        t,
        e,
        n,
        s
      ), t = t.sibling; t !== null; )
        Zu(
          t,
          e,
          n,
          s
        ), t = t.sibling;
  }
  function Qr(t, e, n, s) {
    var o = t.tag;
    if (o === 5 || o === 6)
      o = t.stateNode, e ? n.insertBefore(o, e) : n.appendChild(o), Kr(t, s), Et = !0;
    else if (o !== 4 && (o === 27 && (Kr(t, s), s = null, Ma(t.type) && (n = t.stateNode)), t = t.child, t !== null))
      for (Qr(
        t,
        e,
        n,
        s
      ), t = t.sibling; t !== null; )
        Qr(
          t,
          e,
          n,
          s
        ), t = t.sibling;
  }
  function M0(t) {
    var e = t.stateNode, n = t.memoizedProps;
    try {
      for (var s = t.type, o = e.attributes; o.length; )
        e.removeAttributeNode(o[0]);
      ve(e, s, n), e[de] = t, e[ke] = n;
    } catch (c) {
      Dt(t, t.return, c);
    }
  }
  var Pr = !1, He = null;
  function C0(t) {
    (t.tag === 30 || (t.subtreeFlags & 33554432) !== 0) && (Pr = !0);
  }
  var Mn = null;
  function z0() {
    var t = Mn;
    return Mn = null, t;
  }
  var Ee = 0;
  function $i(t, e, n, s, o) {
    return Ee = 0, O0(
      t.child,
      e,
      n,
      s,
      o
    );
  }
  function O0(t, e, n, s, o) {
    for (var c = !1; t !== null; ) {
      if (t.tag === 5) {
        var p = t.stateNode;
        if (s !== null) {
          var b = Mf(p);
          s.push(b), b.view && (c = !0);
        } else
          c || Mf(p).view && (c = !0);
        Pr = !0, zg(
          p,
          Ee === 0 ? e : e + "_" + Ee,
          n
        ), Ee++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o || O0(
        t.child,
        e,
        n,
        s,
        o
      ) && (c = !0));
      t = t.sibling;
    }
    return c;
  }
  function Cn(t, e) {
    for (; t !== null; )
      t.tag === 5 ? Og(t.stateNode, t.memoizedProps) : (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && e || Cn(
        t.child,
        e
      )), t = t.sibling;
  }
  function Jr(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null; ) {
        if ((t.tag !== 22 || t.memoizedState === null) && (Jr(t), t.tag === 30 && (t.flags & 18874368) !== 0 && t.stateNode.paired)) {
          var e = t.memoizedProps;
          if (e.name == null || e.name === "auto")
            throw Error(r(544));
          var n = e.name;
          e = Zn(e.default, e.share), e !== "none" && ($i(
            t,
            n,
            e,
            null,
            !1
          ) || Cn(t.child, !1));
        }
        t = t.sibling;
      }
  }
  function Ku(t, e) {
    if (t.tag === 30) {
      var n = t.stateNode, s = t.memoizedProps, o = $n(s, n), c = Zn(
        s.default,
        n.paired ? s.share : s.enter
      );
      c !== "none" ? $i(t, o, c, null, !1) ? (Jr(t), n.paired || e || Ii(t, s.onEnter)) : Cn(t.child, !1) : Jr(t);
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null; )
        Ku(t, e), t = t.sibling;
    else Jr(t);
  }
  function Qu(t) {
    if (He !== null && He.size !== 0) {
      var e = He;
      if ((t.subtreeFlags & 18874368) !== 0)
        for (t = t.child; t !== null; ) {
          if (t.tag !== 22 || t.memoizedState === null) {
            if (t.tag === 30 && (t.flags & 18874368) !== 0) {
              var n = t.memoizedProps, s = n.name;
              if (s != null && s !== "auto") {
                var o = e.get(s);
                if (o !== void 0) {
                  var c = Zn(
                    n.default,
                    n.share
                  );
                  if (c !== "none" && ($i(
                    t,
                    s,
                    c,
                    null,
                    !1
                  ) ? (c = t.stateNode, o.paired = c, c.paired = o, Ii(t, n.onShare)) : Cn(t.child, !1)), e.delete(s), e.size === 0) break;
                }
              }
            }
            Qu(t);
          }
          t = t.sibling;
        }
    }
  }
  function Pu(t) {
    if (t.tag === 30) {
      var e = t.memoizedProps, n = $n(e, t.stateNode), s = He !== null ? He.get(n) : void 0, o = Zn(
        e.default,
        s !== void 0 ? e.share : e.exit
      );
      o !== "none" && ($i(t, n, o, null, !1) ? s !== void 0 ? (o = t.stateNode, s.paired = o, o.paired = s, He.delete(n), Ii(t, e.onShare)) : Ii(t, e.onExit) : Cn(t.child, !1)), He !== null && Qu(t);
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null; )
        Pu(t), t = t.sibling;
    else
      He !== null && Qu(t);
  }
  function D0(t) {
    for (t = t.child; t !== null; ) {
      if (t.tag === 30) {
        var e = t.memoizedProps, n = $n(e, t.stateNode);
        e = Zn(e.default, e.update), t.flags &= -5, e !== "none" && $i(
          t,
          n,
          e,
          t.memoizedState = [],
          !1
        );
      } else
        (t.subtreeFlags & 33554432) !== 0 && D0(t);
      t = t.sibling;
    }
  }
  function Ju(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null; ) {
        if (t.tag !== 22 || t.memoizedState === null) {
          if (t.tag === 30 && (t.flags & 18874368) !== 0) {
            var e = t.stateNode;
            e.paired !== null && (e.paired = null, Cn(t.child, !1));
          }
          Ju(t);
        }
        t = t.sibling;
      }
  }
  function Fr(t) {
    if (t.tag === 30)
      t.stateNode.paired = null, Cn(t.child, !1), Ju(t);
    else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null; )
        Fr(t), t = t.sibling;
    else Ju(t);
  }
  function R0(t) {
    for (t = t.child; t !== null; )
      t.tag === 30 ? Cn(t.child, !1) : (t.subtreeFlags & 33554432) !== 0 && R0(t), t = t.sibling;
  }
  function Fu(t, e, n, s, o, c, p) {
    for (var b = !1; e !== null; ) {
      if (e.tag === 5) {
        var S = e.stateNode;
        if (c !== null && Ee < c.length) {
          var M = c[Ee], R = Mf(S);
          (M.view || R.view) && (b = !0);
          var B;
          if (B = (t.flags & 4) === 0)
            if (R.clip) B = !0;
            else {
              B = M.rect;
              var E = R.rect;
              B = B.y !== E.y || B.x !== E.x || B.height !== E.height || B.width !== E.width;
            }
          B && (t.flags |= 4), R.abs ? R = !M.abs : (M = M.rect, R = R.rect, R = M.height !== R.height || M.width !== R.width), R && (t.flags |= 32);
        } else t.flags |= 32;
        (t.flags & 4) !== 0 && zg(
          S,
          Ee === 0 ? n : n + "_" + Ee,
          o
        ), b && (t.flags & 4) !== 0 || (Mn === null && (Mn = []), Mn.push(
          S,
          Ee === 0 ? s : s + "_" + Ee,
          e.memoizedProps
        )), Ee++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && p ? t.flags |= e.flags & 32 : Fu(
        t,
        e.child,
        n,
        s,
        o,
        c,
        p
      ) && (b = !0));
      e = e.sibling;
    }
    return b;
  }
  function V0(t, e) {
    for (t = t.child; t !== null; ) {
      if (t.tag === 30) {
        var n = t.memoizedProps, s = t.stateNode, o = $n(n, s), c = Zn(n.default, n.update), p;
        p = t.memoizedState, t.memoizedState = null, s = t;
        var b = t.child;
        Ee = 0, o = Fu(
          s,
          b,
          o,
          o,
          c,
          p,
          !1
        ), (t.flags & 4) !== 0 && o && Ii(t, n.onUpdate);
      } else
        (t.subtreeFlags & 33554432) !== 0 && V0(t);
      t = t.sibling;
    }
  }
  var oe = !1, zt = !1, zn = !1, Wu = !1, L0 = typeof WeakSet == "function" ? WeakSet : Set, ce = null, On = !1, rl = !1, Wr = !1, Iu = !1;
  function r2(t, e, n) {
    if (t = t.containerInfo, Nf = cs, t = qm(t), Bc(t)) {
      if ("selectionStart" in t)
        var s = {
          start: t.selectionStart,
          end: t.selectionEnd
        };
      else
        t: {
          s = (s = t.ownerDocument) && s.defaultView || window;
          var o = s.getSelection && s.getSelection();
          if (o && o.rangeCount !== 0) {
            s = o.anchorNode;
            var c = o.anchorOffset, p = o.focusNode;
            o = o.focusOffset;
            try {
              s.nodeType, p.nodeType;
            } catch {
              s = null;
              break t;
            }
            var b = 0, S = -1, M = -1, R = 0, B = 0, E = t, D = null;
            e: for (; ; ) {
              for (var J; E !== s || c !== 0 && E.nodeType !== 3 || (S = b + c), E !== p || o !== 0 && E.nodeType !== 3 || (M = b + o), E.nodeType === 3 && (b += E.nodeValue.length), (J = E.firstChild) !== null; )
                D = E, E = J;
              for (; ; ) {
                if (E === t) break e;
                if (D === s && ++R === c && (S = b), D === p && ++B === o && (M = b), (J = E.nextSibling) !== null) break;
                E = D, D = E.parentNode;
              }
              E = J;
            }
            s = S === -1 || M === -1 ? null : { start: S, end: M };
          } else s = null;
        }
      s = s || { start: 0, end: 0 };
    } else s = null;
    for (kf = { focusedElem: t, selectionRange: s }, cs = !1, n = (n & 335544064) === n, ce = e, e = n ? 9270 : 1024; ce !== null; ) {
      if (t = ce, n && (s = t.deletions, s !== null))
        for (c = 0; c < s.length; c++)
          n && Pu(s[c]);
      if (t.alternate === null && (t.flags & 2) !== 0)
        n && C0(t), Ir(n);
      else {
        if (t.tag === 22) {
          if (s = t.alternate, t.memoizedState !== null) {
            s !== null && s.memoizedState === null && n && Pu(s), Ir(n);
            continue;
          } else if (s !== null && s.memoizedState !== null) {
            n && C0(t), Ir(n);
            continue;
          }
        }
        s = t.child, (t.subtreeFlags & e) !== 0 && s !== null ? (s.return = t, ce = s) : (n && D0(t), Ir(n));
      }
    }
    He = null;
  }
  function Ir(t) {
    for (; ce !== null; ) {
      var e = ce, n = t, s = e.alternate, o = e.flags;
      switch (e.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((o & 1024) !== 0 && s !== null) {
            n = void 0, o = s.memoizedProps, s = s.memoizedState;
            var c = e.stateNode;
            try {
              var p = li(
                e.type,
                o
              );
              n = c.getSnapshotBeforeUpdate(
                p,
                s
              ), c.__reactInternalSnapshotBeforeUpdate = n;
            } catch (b) {
              Dt(e, e.return, b);
            }
          }
          break;
        case 3:
          if ((o & 1024) !== 0) {
            if (s = e.stateNode.containerInfo, n = s.nodeType, n === 9)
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
          n && s !== null && (n = $n(
            s.memoizedProps,
            s.stateNode
          ), o = e.memoizedProps, o = Zn(o.default, o.update), o !== "none" && $i(
            s,
            n,
            o,
            s.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((o & 1024) !== 0) throw Error(r(163));
      }
      if (s = e.sibling, s !== null) {
        s.return = e.return, ce = s;
        break;
      }
      ce = e.return;
    }
  }
  function U0(t, e, n) {
    var s = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        Dn(t, n), s & 4 && sl(5, n);
        break;
      case 1:
        if (Dn(t, n), s & 4)
          if (t = n.stateNode, e === null)
            try {
              t.componentDidMount();
            } catch (p) {
              Dt(n, n.return, p);
            }
          else {
            var o = li(
              n.type,
              e.memoizedProps
            );
            e = e.memoizedState;
            try {
              t.componentDidUpdate(
                o,
                e,
                t.__reactInternalSnapshotBeforeUpdate
              );
            } catch (p) {
              Dt(
                n,
                n.return,
                p
              );
            }
          }
        s & 64 && k0(n), s & 512 && _n(n, n.return);
        break;
      case 3:
        if (Dn(t, n), s & 64 && (t = n.updateQueue, t !== null)) {
          if (e = null, n.child !== null)
            switch (n.child.tag) {
              case 27:
              case 5:
                e = n.child.stateNode;
                break;
              case 1:
                e = n.child.stateNode;
            }
          try {
            pp(t, e);
          } catch (p) {
            Dt(n, n.return, p);
          }
        }
        break;
      case 27:
        e === null && s & 4 && M0(n);
      case 26:
      case 5:
        Dn(t, n), e === null && s & 4 && Gu(n), s & 512 && _n(n, n.return);
        break;
      case 12:
        Dn(t, n);
        break;
      case 31:
        Dn(t, n), s & 4 && Y0(t, n);
        break;
      case 13:
        Dn(t, n), s & 4 && G0(t, n), s & 64 && (t = n.memoizedState, t !== null && (t = t.dehydrated, t !== null && (n = x2.bind(
          null,
          n
        ), tS(t, n))));
        break;
      case 22:
        if (s = n.memoizedState !== null || oe, !s) {
          var c = e !== null && e.memoizedState !== null || zt;
          e = oe, o = zt, oe = s, (zt = c) && !o ? (s = 2, (n.subtreeFlags & 8772) !== 0 && (s |= 1), un(
            t,
            n,
            s
          )) : Dn(t, n), oe = e, zt = o;
        }
        break;
      case 30:
        Dn(t, n), s & 512 && _n(n, n.return);
        break;
      case 7:
        s & 512 && _n(n, n.return);
      default:
        Dn(t, n);
    }
  }
  function tf(t, e) {
    for (t = t.child; t !== null; )
      B0(t, e), t = t.sibling;
  }
  function B0(t, e) {
    switch (t.tag) {
      case 5:
      case 26:
        try {
          var n = t.stateNode;
          if (e) {
            var s = n.style;
            typeof s.setProperty == "function" ? s.setProperty("display", "none", "important") : s.display = "none";
          } else {
            var o = t.stateNode, c = t.memoizedProps.style, p = c != null && c.hasOwnProperty("display") ? c.display : null;
            o.style.display = p == null || typeof p == "boolean" ? "" : ("" + p).trim();
          }
        } catch (S) {
          Dt(t, t.return, S);
        }
        ef(t, e);
        break;
      case 6:
        try {
          t.stateNode.nodeValue = e ? "" : t.memoizedProps, Et = !0;
        } catch (S) {
          Dt(t, t.return, S);
        }
        break;
      case 18:
        try {
          var b = t.stateNode;
          e ? Cg(b, !0) : Cg(t.stateNode, !1);
        } catch (S) {
          Dt(t, t.return, S);
        }
        break;
      case 22:
      case 23:
        t.memoizedState === null && tf(t, e);
        break;
      default:
        tf(t, e);
    }
  }
  function ef(t, e) {
    if (t.subtreeFlags & 67108864)
      for (t = t.child; t !== null; ) {
        t: {
          var n = t, s = e;
          switch (n.tag) {
            case 4:
              B0(n, s);
              break t;
            case 22:
              n.memoizedState === null && ef(n, s);
              break t;
            default:
              ef(n, s);
          }
        }
        t = t.sibling;
      }
  }
  function H0(t) {
    var e = t.alternate;
    e !== null && (t.alternate = null, H0(e)), t.child = null, t.deletions = null, t.sibling = null, t.tag === 5 && (e = t.stateNode, e !== null && ir(e)), t.stateNode = null, t.return = null, t.dependencies = null, t.memoizedProps = null, t.memoizedState = null, t.pendingProps = null, t.stateNode = null, t.updateQueue = null;
  }
  var Xt = null, _e = !1;
  function on(t, e, n) {
    for (n = n.child; n !== null; )
      q0(t, e, n), n = n.sibling;
  }
  function q0(t, e, n) {
    if (Re && typeof Re.onCommitFiberUnmount == "function")
      try {
        Re.onCommitFiberUnmount(Ms, n);
      } catch {
      }
    switch (n.tag) {
      case 26:
        zt || ge(n, e), on(
          t,
          e,
          n
        ), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !zt && (n = n.stateNode, n.parentNode.removeChild(n));
        break;
      case 27:
        zt || ge(n, e), ll(n);
        var s = Xt, o = _e;
        Ma(n.type) && (Xt = n.stateNode, _e = !1), on(
          t,
          e,
          n
        ), $g(
          n.stateNode,
          n.type,
          n.memoizedProps
        ), Xt = s, _e = o;
        break;
      case 5:
        zt || ge(n, e), ll(n);
      case 6:
        if (n.tag === 6 && ll(n), s = Xt, o = _e, Xt = null, on(
          t,
          e,
          n
        ), Xt = s, _e = o, Xt !== null)
          if (_e)
            try {
              (Xt.nodeType === 9 ? Xt.body : Xt.nodeName === "HTML" ? Xt.ownerDocument.body : Xt).removeChild(n.stateNode), Et = !0;
            } catch (c) {
              Dt(
                n,
                e,
                c
              );
            }
          else
            try {
              Xt.removeChild(n.stateNode), Et = !0;
            } catch (c) {
              Dt(
                n,
                e,
                c
              );
            }
        break;
      case 18:
        Xt !== null && (_e ? (t = Xt, Mg(
          t.nodeType === 9 ? t.body : t.nodeName === "HTML" ? t.ownerDocument.body : t,
          n.stateNode
        ), us(t)) : Mg(Xt, n.stateNode));
        break;
      case 4:
        s = Xt, o = _e, Xt = n.stateNode.containerInfo, _e = !0, on(
          t,
          e,
          n
        ), Xt = s, _e = o;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        Ta(2, n, e), zt || Ta(4, n, e), on(
          t,
          e,
          n
        );
        break;
      case 1:
        zt || (ge(n, e), s = n.stateNode, typeof s.componentWillUnmount == "function" && A0(
          n,
          e,
          s
        )), on(
          t,
          e,
          n
        );
        break;
      case 21:
        on(
          t,
          e,
          n
        );
        break;
      case 22:
        zt = (s = zt) || n.memoizedState !== null, on(
          t,
          e,
          n
        ), zt = s;
        break;
      case 30:
        ge(n, e), on(
          t,
          e,
          n
        );
        break;
      case 7:
        zt || ge(n, e), on(
          t,
          e,
          n
        );
        break;
      default:
        on(
          t,
          e,
          n
        );
    }
  }
  function Y0(t, e) {
    if (e.memoizedState === null && (t = e.alternate, t !== null && (t = t.memoizedState, t !== null))) {
      t = t.dehydrated;
      try {
        us(t);
      } catch (n) {
        Dt(e, e.return, n);
      }
    }
  }
  function G0(t, e) {
    if (e.memoizedState === null && (t = e.alternate, t !== null && (t = t.memoizedState, t !== null && (t = t.dehydrated, t !== null))))
      try {
        us(t);
      } catch (n) {
        Dt(e, e.return, n);
      }
  }
  function o2(t) {
    switch (t.tag) {
      case 31:
      case 13:
      case 19:
        var e = t.stateNode;
        return e === null && (e = t.stateNode = new L0()), e;
      case 22:
        return t = t.stateNode, e = t._retryCache, e === null && (e = t._retryCache = new L0()), e;
      default:
        throw Error(r(435, t.tag));
    }
  }
  function to(t, e) {
    var n = o2(t);
    e.forEach(function(s) {
      if (!n.has(s)) {
        n.add(s);
        var o = b2.bind(null, t, s);
        s.then(o, o);
      }
    });
  }
  function Se(t, e, n) {
    var s = e.deletions;
    if (s !== null)
      for (var o = 0; o < s.length; o++) {
        var c = s[o], p = t, b = e, S = b;
        t: for (; S !== null; ) {
          switch (S.tag) {
            case 27:
              if (Ma(S.type)) {
                Xt = S.stateNode, _e = !1;
                break t;
              }
              break;
            case 5:
              Xt = S.stateNode, _e = !1;
              break t;
            case 3:
            case 4:
              Xt = S.stateNode.containerInfo, _e = !0;
              break t;
          }
          S = S.return;
        }
        if (Xt === null) throw Error(r(160));
        q0(p, b, c), Xt = null, _e = !1, p = c.alternate, p !== null && (p.return = null), c.return = null;
      }
    if (e.subtreeFlags & 13886)
      for (e = e.child; e !== null; )
        X0(e, t, n), e = e.sibling;
  }
  var cn = null;
  function X0(t, e, n) {
    var s = t.alternate, o = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (o & 4 && (s = t.updateQueue, s = s !== null ? s.events : null, s !== null))
          for (var c = 0; c < s.length; c++) {
            var p = s[c];
            p.ref.impl = p.nextImpl;
          }
        Se(e, t, n), Te(t), o & 4 && (Ta(3, t, t.return), sl(3, t), Ta(5, t, t.return));
        break;
      case 1:
        Se(e, t, n), Te(t), o & 512 && (zt || s === null || ge(s, s.return)), o & 64 && oe && (t = t.updateQueue, t !== null && (e = t.callbacks, e !== null && (n = t.shared.hiddenCallbacks, t.shared.hiddenCallbacks = n === null ? e : n.concat(e))));
        break;
      case 26:
        if (c = cn, Se(e, t, n), Te(t), o & 512 && (zt || s === null || ge(s, s.return)), o & 4)
          if (o = s !== null ? s.memoizedState : null, n = t.memoizedState, s === null)
            if (n === null)
              if (t.stateNode === null)
                if (oe)
                  t.stateNode = Ag(
                    t.type,
                    t.memoizedProps,
                    e.containerInfo,
                    t
                  );
                else {
                  t: {
                    e = t.type, n = t.memoizedProps, o = c.ownerDocument || c;
                    e: switch (e) {
                      case "title":
                        s = o.getElementsByTagName("title")[0], (!s || s[Os] || s[de] || s.namespaceURI === "http://www.w3.org/2000/svg" || s.hasAttribute("itemprop")) && (s = o.createElement(e), o.head.insertBefore(
                          s,
                          o.querySelector("head > title")
                        )), ve(s, e, n), s[de] = t, le(s), e = s;
                        break t;
                      case "link":
                        if (c = Fg(
                          "link",
                          "href",
                          o
                        ).get(e + (n.href || ""))) {
                          for (p = 0; p < c.length; p++)
                            if (s = c[p], s.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && s.getAttribute("rel") === (n.rel == null ? null : n.rel) && s.getAttribute("title") === (n.title == null ? null : n.title) && s.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
                              c.splice(p, 1);
                              break e;
                            }
                        }
                        s = o.createElement(e), ve(s, e, n), o.head.appendChild(s);
                        break;
                      case "meta":
                        if (c = Fg(
                          "meta",
                          "content",
                          o
                        ).get(e + (n.content || ""))) {
                          for (p = 0; p < c.length; p++)
                            if (s = c[p], s.getAttribute("content") === (n.content == null ? null : "" + n.content) && s.getAttribute("name") === (n.name == null ? null : n.name) && s.getAttribute("property") === (n.property == null ? null : n.property) && s.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && s.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
                              c.splice(p, 1);
                              break e;
                            }
                        }
                        s = o.createElement(e), ve(s, e, n), o.head.appendChild(s);
                        break;
                      default:
                        throw Error(r(468, e));
                    }
                    s[de] = t, le(s), e = s;
                  }
                  t.stateNode = e;
                }
              else
                oe || Hf(c, t.type, t.stateNode);
            else
              t.stateNode = Jg(
                c,
                n,
                t.memoizedProps
              );
          else
            o !== n ? (o === null ? (e = s.stateNode, e === null || zt || e.parentNode.removeChild(e)) : o.count--, n === null ? oe || Hf(c, t.type, t.stateNode) : Jg(c, n, t.memoizedProps)) : n === null && t.stateNode !== null && Xu(
              t,
              t.memoizedProps,
              s.memoizedProps
            );
        break;
      case 27:
        Se(e, t, n), Te(t), o & 512 && (zt || s === null || ge(s, s.return)), s !== null && o & 4 && Xu(
          t,
          t.memoizedProps,
          s.memoizedProps
        );
        break;
      case 5:
        if (c = zn, zn = !1, Se(e, t, n), zn = c, Te(t), o & 512 && (zt || s === null || ge(s, s.return)), t.flags & 32) {
          e = t.stateNode;
          try {
            Ai(e, ""), Et = !0;
          } catch (R) {
            Dt(t, t.return, R);
          }
        }
        o & 4 && t.stateNode != null && (e = t.memoizedProps, Xu(
          t,
          e,
          s !== null ? s.memoizedProps : e
        )), o & 1024 && (Wu = !0);
        break;
      case 6:
        if (Se(e, t, n), Te(t), o & 4) {
          if (t.stateNode === null)
            throw Error(r(162));
          e = t.memoizedProps, n = t.stateNode;
          try {
            n.nodeValue = e, Et = !0;
          } catch (R) {
            Dt(t, t.return, R);
          }
        }
        break;
      case 3:
        if (Et = !1, go = null, c = cn, cn = gl(e.containerInfo), Se(e, t, n), cn = c, Te(t), o & 4 && s !== null && s.memoizedState.isDehydrated)
          try {
            us(e.containerInfo);
          } catch (R) {
            Dt(t, t.return, R);
          }
        Wu && (Wu = !1, $0(t)), Et = !1;
        break;
      case 4:
        o = zn, zn = oe, s = fm(), c = cn, cn = gl(
          t.stateNode.containerInfo
        ), Se(e, t, n), Te(t), cn = c, Et && rl && (Wr = !0), Et = s, zn = o;
        break;
      case 12:
        Se(e, t, n), Te(t);
        break;
      case 31:
        Se(e, t, n), Te(t), o & 4 && (e = t.updateQueue, e !== null && (t.updateQueue = null, to(t, e)));
        break;
      case 13:
        Se(e, t, n), Te(t), t.child.flags & 8192 && t.memoizedState !== null != (s !== null && s.memoizedState !== null) && (ao = De()), o & 4 && (e = t.updateQueue, e !== null && (t.updateQueue = null, to(t, e)));
        break;
      case 22:
        c = t.memoizedState !== null, p = s !== null && s.memoizedState !== null;
        var b = oe, S = zt, M = zn;
        oe = b || c, zn = M || c, zt = S || p, Se(e, t, n), zt = S, zn = M, oe = b, Te(t), o & 8192 && (e = t.stateNode, e._visibility = c ? e._visibility & -2 : e._visibility | 1, !c || s === null || p || oe || zt || (e = p || zt, n = oe, s = zt, oe = c || oe, zt = e, ja(t, 2), oe = n, zt = s), !c && zn || tf(t, c)), o & 4 && (e = t.updateQueue, e !== null && (n = e.retryQueue, n !== null && (e.retryQueue = null, to(t, n))));
        break;
      case 19:
        Se(e, t, n), Te(t), o & 4 && (e = t.updateQueue, e !== null && (t.updateQueue = null, to(t, e)));
        break;
      case 30:
        o & 512 && (zt || s === null || ge(s, s.return)), o = fm(), c = rl, p = (n & 335544064) === n, b = t.memoizedProps, rl = p && Zn(
          b.default,
          b.update
        ) !== "none", Se(e, t, n), Te(t), p && s !== null && Et && (t.flags |= 4), rl = c, Et = o;
        break;
      case 21:
        break;
      case 7:
        o & 512 && (zt || s === null || ge(s, s.return)), s && s.stateNode !== null && (s.stateNode._fragmentFiber = t);
      default:
        Se(e, t, n), Te(t);
    }
  }
  function Te(t) {
    var e = t.flags;
    if (e & 2) {
      try {
        for (var n, s = t.return; s !== null; ) {
          if (_0(s)) {
            n = s;
            break;
          }
          s = s.return;
        }
        s = null;
        for (var o = t.return; o !== null; ) {
          if (Yu(o)) {
            var c = o.stateNode;
            s === null ? s = [c] : s.push(c);
          }
          if (qu(o)) break;
          o = o.return;
        }
        var p = s;
        if (n == null) throw Error(r(160));
        switch (n.tag) {
          case 27:
            var b = n.stateNode, S = $u(t);
            Qr(
              t,
              S,
              b,
              p
            );
            break;
          case 5:
            var M = n.stateNode;
            n.flags & 32 && (Ai(M, ""), n.flags &= -33);
            var R = $u(t);
            Qr(
              t,
              R,
              M,
              p
            );
            break;
          case 3:
          case 4:
            var B = n.stateNode.containerInfo, E = $u(t);
            Zu(
              t,
              E,
              B,
              p
            );
            break;
          default:
            throw Error(r(161));
        }
      } catch (D) {
        Dt(t, t.return, D);
      }
      t.flags &= -3;
    }
    e & 4096 && (t.flags &= -4097);
  }
  function $0(t) {
    if (t.subtreeFlags & 1024)
      for (t = t.child; t !== null; ) {
        var e = t;
        $0(e), e.tag === 5 && e.flags & 1024 && (e = e.stateNode, cs = !0, e.reset(), cs = !1), t = t.sibling;
      }
  }
  function Zi(t, e) {
    if (e.subtreeFlags & 9270)
      for (e = e.child; e !== null; )
        Z0(e, t), e = e.sibling;
    else V0(e);
  }
  function Z0(t, e) {
    var n = t.alternate;
    if (n === null) Ku(t, !1);
    else
      switch (t.tag) {
        case 3:
          if (Iu = On = !1, z0(), Zi(e, t), !On && !Wr) {
            if (t = Mn, t !== null)
              for (var s = 0; s < t.length; s += 3) {
                n = t[s];
                var o = t[s + 1];
                Og(n, t[s + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(" + o + ")"
                  }
                );
              }
            t = e.containerInfo, t = t.nodeType === 9 ? t.documentElement : t.ownerDocument.documentElement, t !== null && t.style.viewTransitionName === "" && (t.style.viewTransitionName = "none", t.animate(
              { opacity: [0, 0], pointerEvents: ["none", "none"] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition-group(root)"
              }
            ), t.animate(
              { width: [0, 0], height: [0, 0] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition"
              }
            )), Iu = !0;
          }
          Mn = null;
          break;
        case 5:
          Zi(e, t);
          break;
        case 4:
          s = On, On = !1, Zi(e, t), On && (Wr = !0), On = s;
          break;
        case 22:
          t.memoizedState === null && (n.memoizedState !== null ? Ku(t, !1) : Zi(e, t));
          break;
        case 30:
          s = On, o = z0(), On = !1, Zi(e, t), On && (t.flags |= 4);
          var c = t.memoizedProps, p = t.stateNode;
          e = $n(c, p), p = $n(n.memoizedProps, p);
          var b = Zn(c.default, c.update);
          b === "none" ? e = !1 : (c = n.memoizedState, n.memoizedState = null, n = t.child, Ee = 0, e = Fu(
            t,
            n,
            e,
            p,
            b,
            c,
            !0
          ), Ee !== (c === null ? 0 : c.length) && (t.flags |= 32)), (t.flags & 4) !== 0 && e ? (Ii(
            t,
            t.memoizedProps.onUpdate
          ), Mn = o) : o !== null && (o.push.apply(o, Mn), Mn = o), On = (t.flags & 32) !== 0 ? !0 : s;
          break;
        default:
          Zi(e, t);
      }
  }
  function Dn(t, e) {
    if (e.subtreeFlags & 8772)
      for (e = e.child; e !== null; )
        U0(t, e.alternate, e), e = e.sibling;
  }
  function ja(t, e) {
    for (t = t.child; t !== null; ) {
      var n = t, s = e;
      switch (n.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          Ta(4, n, n.return), ja(
            n,
            s
          );
          break;
        case 1:
          ge(n, n.return);
          var o = n.stateNode;
          typeof o.componentWillUnmount == "function" && A0(
            n,
            n.return,
            o
          ), ja(
            n,
            s
          );
          break;
        case 27:
          (s & 2) !== 0 && $g(
            n.stateNode,
            n.type,
            n.memoizedProps
          );
        case 5:
          ge(n, n.return), n.tag !== 5 && n.tag !== 27 || ll(n), ja(
            n,
            s
          );
          break;
        case 6:
          ll(n);
          break;
        case 26:
          ge(n, n.return), o = n.stateNode, n.memoizedState !== null || o === null || zt || o.parentNode.removeChild(o), ja(
            n,
            s
          );
          break;
        case 22:
          n.memoizedState === null && ja(
            n,
            s
          );
          break;
        case 30:
          ge(n, n.return), ja(
            n,
            s
          );
          break;
        case 7:
          ge(n, n.return);
        default:
          ja(
            n,
            s
          );
      }
      t = t.sibling;
    }
  }
  function un(t, e, n) {
    for (n = (e.subtreeFlags & 8772) !== 0 ? n : n & -2, e = e.child; e !== null; ) {
      var s = e.alternate, o = t, c = e, p = c.flags, b = (n & 1) !== 0;
      switch (c.tag) {
        case 0:
        case 11:
        case 15:
          un(
            o,
            c,
            n
          ), sl(4, c);
          break;
        case 1:
          if (un(
            o,
            c,
            n
          ), s = c, o = s.stateNode, typeof o.componentDidMount == "function")
            try {
              o.componentDidMount();
            } catch (R) {
              Dt(s, s.return, R);
            }
          if (s = c, o = s.updateQueue, o !== null) {
            var S = s.stateNode;
            try {
              var M = o.shared.hiddenCallbacks;
              if (M !== null)
                for (o.shared.hiddenCallbacks = null, o = 0; o < M.length; o++)
                  mp(M[o], S);
            } catch (R) {
              Dt(s, s.return, R);
            }
          }
          b && p & 64 && k0(c), _n(c, c.return);
          break;
        case 27:
          (n & 2) !== 0 && M0(c);
        case 5:
          c.tag !== 5 && c.tag !== 27 || E0(c), un(
            o,
            c,
            n
          ), b && s === null && p & 4 && Gu(c), _n(c, c.return);
          break;
        case 6:
          E0(c);
          break;
        case 26:
          S = c.stateNode, c.memoizedState !== null || S === null || oe || Hf(
            gl(S.ownerDocument),
            c.type,
            S
          ), un(
            o,
            c,
            n
          ), b && s === null && p & 4 && Gu(c), _n(c, c.return);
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
          ), b && p & 4 && Y0(o, c);
          break;
        case 13:
          un(
            o,
            c,
            n
          ), b && p & 4 && G0(o, c);
          break;
        case 22:
          c.memoizedState === null && un(
            o,
            c,
            n
          ), _n(c, c.return);
          break;
        case 30:
          un(
            o,
            c,
            n
          ), _n(c, c.return);
          break;
        case 7:
          _n(c, c.return);
        default:
          un(
            o,
            c,
            n
          );
      }
      e = e.sibling;
    }
  }
  function nf(t, e) {
    var n = null;
    t !== null && t.memoizedState !== null && t.memoizedState.cachePool !== null && (n = t.memoizedState.cachePool.pool), t = null, e.memoizedState !== null && e.memoizedState.cachePool !== null && (t = e.memoizedState.cachePool.pool), t !== n && (t != null && t.refCount++, n != null && Zs(n));
  }
  function af(t, e) {
    t = null, e.alternate !== null && (t = e.alternate.memoizedState.cache), e = e.memoizedState.cache, e !== t && (e.refCount++, t != null && Zs(t));
  }
  function We(t, e, n, s) {
    var o = (n & 335544064) === n;
    if (e.subtreeFlags & (o ? 10262 : 10256))
      for (e = e.child; e !== null; )
        K0(
          t,
          e,
          n,
          s
        ), e = e.sibling;
    else o && R0(e);
  }
  function K0(t, e, n, s) {
    var o = (n & 335544064) === n;
    o && e.alternate === null && e.return !== null && e.return.alternate !== null && Fr(e);
    var c = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        We(
          t,
          e,
          n,
          s
        ), c & 2048 && sl(9, e);
        break;
      case 1:
        We(
          t,
          e,
          n,
          s
        );
        break;
      case 3:
        We(
          t,
          e,
          n,
          s
        ), o && Iu && (t = t.containerInfo, t = t.nodeType === 9 ? t.body : t.nodeName === "HTML" ? t.ownerDocument.body : t, t.style.viewTransitionName === "root" && (t.style.viewTransitionName = ""), t = t.ownerDocument.documentElement, t !== null && t.style.viewTransitionName === "none" && (t.style.viewTransitionName = "")), c & 2048 && (c = null, e.alternate !== null && (c = e.alternate.memoizedState.cache), e = e.memoizedState.cache, e !== c && (e.refCount++, c != null && Zs(c)));
        break;
      case 12:
        if (c & 2048) {
          We(
            t,
            e,
            n,
            s
          ), c = e.stateNode;
          try {
            var p = e.memoizedProps, b = p.id, S = p.onPostCommit;
            typeof S == "function" && S(
              b,
              e.alternate === null ? "mount" : "update",
              c.passiveEffectDuration,
              -0
            );
          } catch (M) {
            Dt(e, e.return, M);
          }
        } else
          We(
            t,
            e,
            n,
            s
          );
        break;
      case 31:
        We(
          t,
          e,
          n,
          s
        );
        break;
      case 13:
        We(
          t,
          e,
          n,
          s
        );
        break;
      case 23:
        break;
      case 22:
        p = e.stateNode, b = e.alternate, e.memoizedState !== null ? (o && b !== null && b.memoizedState === null && Fr(b), p._visibility & 2 ? We(
          t,
          e,
          n,
          s
        ) : ol(
          t,
          e
        )) : (o && b !== null && b.memoizedState !== null && Fr(e), p._visibility & 2 ? We(
          t,
          e,
          n,
          s
        ) : (p._visibility |= 2, Ki(
          t,
          e,
          n,
          s,
          (e.subtreeFlags & 10256) !== 0 || !1
        ))), c & 2048 && nf(b, e);
        break;
      case 24:
        We(
          t,
          e,
          n,
          s
        ), c & 2048 && af(e.alternate, e);
        break;
      case 30:
        o && (c = e.alternate, c !== null && (Cn(c.child, !0), Cn(e.child, !0))), We(
          t,
          e,
          n,
          s
        );
        break;
      default:
        We(
          t,
          e,
          n,
          s
        );
    }
  }
  function Ki(t, e, n, s, o) {
    for (o = o && ((e.subtreeFlags & 10256) !== 0 || !1), e = e.child; e !== null; ) {
      var c = t, p = e, b = n, S = s, M = p.flags;
      switch (p.tag) {
        case 0:
        case 11:
        case 15:
          Ki(
            c,
            p,
            b,
            S,
            o
          ), sl(8, p);
          break;
        case 23:
          break;
        case 22:
          var R = p.stateNode;
          p.memoizedState !== null ? R._visibility & 2 ? Ki(
            c,
            p,
            b,
            S,
            o
          ) : ol(
            c,
            p
          ) : (R._visibility |= 2, Ki(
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
          Ki(
            c,
            p,
            b,
            S,
            o
          ), o && M & 2048 && af(p.alternate, p);
          break;
        default:
          Ki(
            c,
            p,
            b,
            S,
            o
          );
      }
      e = e.sibling;
    }
  }
  function ol(t, e) {
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; ) {
        var n = t, s = e, o = s.flags;
        switch (s.tag) {
          case 22:
            ol(n, s), o & 2048 && nf(
              s.alternate,
              s
            );
            break;
          case 24:
            ol(n, s), o & 2048 && af(s.alternate, s);
            break;
          default:
            ol(n, s);
        }
        e = e.sibling;
      }
  }
  var ri = 8192;
  function oi(t, e, n) {
    if (t.subtreeFlags & ri)
      for (t = t.child; t !== null; )
        Q0(
          t,
          e,
          n
        ), t = t.sibling;
  }
  function Q0(t, e, n) {
    switch (t.tag) {
      case 26:
        oi(
          t,
          e,
          n
        ), t.flags & ri && (t.memoizedState !== null ? mS(
          n,
          cn,
          t.memoizedState,
          t.memoizedProps
        ) : (t = t.stateNode, (e & 335544128) === e && ev(n, t)));
        break;
      case 5:
        oi(
          t,
          e,
          n
        ), t.flags & ri && (t = t.stateNode, (e & 335544128) === e && ev(n, t));
        break;
      case 3:
      case 4:
        var s = cn;
        cn = gl(t.stateNode.containerInfo), oi(
          t,
          e,
          n
        ), cn = s;
        break;
      case 22:
        t.memoizedState === null && (s = t.alternate, s !== null && s.memoizedState !== null ? (s = ri, ri = 16777216, oi(
          t,
          e,
          n
        ), ri = s) : oi(
          t,
          e,
          n
        ));
        break;
      case 30:
        if ((t.flags & ri) !== 0 && (s = t.memoizedProps.name, s != null && s !== "auto")) {
          var o = t.stateNode;
          o.paired = null, He === null && (He = /* @__PURE__ */ new Map()), He.set(s, o);
        }
        oi(
          t,
          e,
          n
        );
        break;
      default:
        oi(
          t,
          e,
          n
        );
    }
  }
  function P0(t) {
    var e = t.alternate;
    if (e !== null && (t = e.child, t !== null)) {
      e.child = null;
      do
        e = t.sibling, t.sibling = null, t = e;
      while (t !== null);
    }
  }
  function cl(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var n = 0; n < e.length; n++) {
          var s = e[n];
          ce = s, F0(
            s,
            t
          );
        }
      P0(t);
    }
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; )
        J0(t), t = t.sibling;
  }
  function J0(t) {
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        cl(t), t.flags & 2048 && Ta(9, t, t.return);
        break;
      case 3:
        cl(t);
        break;
      case 12:
        cl(t);
        break;
      case 22:
        var e = t.stateNode;
        t.memoizedState !== null && e._visibility & 2 && (t.return === null || t.return.tag !== 13) ? (e._visibility &= -3, eo(t)) : cl(t);
        break;
      default:
        cl(t);
    }
  }
  function eo(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var n = 0; n < e.length; n++) {
          var s = e[n];
          ce = s, F0(
            s,
            t
          );
        }
      P0(t);
    }
    for (t = t.child; t !== null; ) {
      switch (e = t, e.tag) {
        case 0:
        case 11:
        case 15:
          Ta(8, e, e.return), eo(e);
          break;
        case 22:
          n = e.stateNode, n._visibility & 2 && (n._visibility &= -3, eo(e));
          break;
        default:
          eo(e);
      }
      t = t.sibling;
    }
  }
  function F0(t, e) {
    for (; ce !== null; ) {
      var n = ce;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          Ta(8, n, e);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var s = n.memoizedState.cachePool.pool;
            s != null && s.refCount++;
          }
          break;
        case 24:
          Zs(n.memoizedState.cache);
      }
      if (s = n.child, s !== null) s.return = n, ce = s;
      else
        t: for (n = t; ce !== null; ) {
          s = ce;
          var o = s.sibling, c = s.return;
          if (H0(s), s === n) {
            ce = null;
            break t;
          }
          if (o !== null) {
            o.return = c, ce = o;
            break t;
          }
          ce = c;
        }
    }
  }
  var c2 = {
    getCacheForType: function(t) {
      var e = he(Wt), n = e.data.get(t);
      return n === void 0 && (n = t(), e.data.set(t, n)), n;
    },
    cacheSignal: function() {
      return he(Wt).controller.signal;
    }
  }, u2 = typeof WeakMap == "function" ? WeakMap : Map, Mt = 0, Ut = null, bt = null, St = 0, Ot = 0, qe = null, Na = !1, Qi = !1, sf = !1, ea = 0, Kt = 0, ka = 0, ci = 0, no = 0, Ye = 0, Pi = 0, ul = null, Me = null, lf = !1, ao = 0, W0 = 0, io = 1 / 0, so = null, Aa = null, $t = 0, fn = null, ui = null, Rn = 0, rf = 0, of = null, I0 = null, Ji = null, Fi = null, Wi = null, fl = 0, lo = null;
  function Ge() {
    return (Mt & 2) !== 0 && St !== 0 ? St & -St : nt.T !== null ? yf() : nm();
  }
  function tg() {
    if (Ye === 0)
      if ((St & 536870912) === 0 || xt) {
        var t = tr;
        tr <<= 1, (tr & 3932160) === 0 && (tr = 262144), Ye = t;
      } else Ye = 536870912;
    return t = me.current, t !== null && (t.flags |= 32), Ye;
  }
  function Ii(t, e) {
    if (e != null) {
      var n = t.stateNode, s = n.ref;
      s === null && (s = n.ref = Dg(
        $n(t.memoizedProps, n)
      )), Fi === null && (Fi = []), Fi.push(e.bind(null, s));
    }
  }
  function Ce(t, e, n) {
    (t === Ut && (Ot === 2 || Ot === 9) || t.cancelPendingCommit !== null) && (ts(t, 0), Ea(
      t,
      St,
      Ye,
      !1
    )), zs(t, n), ((Mt & 2) === 0 || t !== Ut) && (t === Ut && ((Mt & 2) === 0 && (ci |= n), Kt === 4 && Ea(
      t,
      St,
      Ye,
      !1
    )), Vn(t));
  }
  function eg(t, e, n) {
    if ((Mt & 6) !== 0) throw Error(r(327));
    var s = !n && (e & 127) === 0 && (e & t.expiredLanes) === 0 || Cs(t, e), o = s ? h2(t, e) : uf(t, e, !0), c = s;
    do {
      if (o === 0) {
        Qi && !s && Ea(t, e, 0, !1);
        break;
      } else {
        if (n = t.current.alternate, c && !f2(n)) {
          o = uf(t, e, !1), c = !1;
          continue;
        }
        if (o === 2) {
          if (c = e, t.errorRecoveryDisabledLanes & c)
            var p = 0;
          else
            p = t.pendingLanes & -536870913, p = p !== 0 ? p : p & 536870912 ? 536870912 : 0;
          if (p !== 0) {
            e = p;
            t: {
              var b = t;
              o = ul;
              var S = b.current.memoizedState.isDehydrated;
              if (S && (ts(b, p).flags |= 256), p = uf(
                b,
                p,
                !1
              ), p !== 2 && p !== 6) {
                if (sf && !S) {
                  b.errorRecoveryDisabledLanes |= c, ci |= c, o = 4;
                  break t;
                }
                c = Me, Me = o, c !== null && (Me === null ? Me = c : Me.push.apply(
                  Me,
                  c
                ));
              }
              o = p;
            }
            if (c = !1, o !== 2) continue;
          }
        }
        if (o === 1) {
          ts(t, 0), Ea(t, e, 0, !0);
          break;
        }
        t: {
          switch (s = t, c = o, c) {
            case 0:
            case 1:
              throw Error(r(345));
            case 4:
              if ((e & 4194048) !== e && (e & 62914560) !== e)
                break;
            case 6:
              Ea(
                s,
                e,
                Ye,
                !Na
              );
              break t;
            case 2:
              Me = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(r(329));
          }
          if ((e & 62914560) === e && (o = ao + 300 - De(), 10 < o)) {
            if (Ea(
              s,
              e,
              Ye,
              !Na
            ), nr(s, 0, !0) !== 0) break t;
            Rn = e, s.timeoutHandle = _f(
              ng.bind(
                null,
                s,
                n,
                Me,
                so,
                lf,
                e,
                Ye,
                ci,
                Pi,
                Na,
                c,
                "Throttled",
                -0,
                0
              ),
              o
            );
            break t;
          }
          ng(
            s,
            n,
            Me,
            so,
            lf,
            e,
            Ye,
            ci,
            Pi,
            Na,
            c,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    Vn(t);
  }
  function ng(t, e, n, s, o, c, p, b, S, M, R, B, E, D) {
    t.timeoutHandle = -1;
    var J = e.subtreeFlags, I = (c & 335544064) === c;
    if (B = null, (I || J & 8192 || (J & 16785408) === 16785408) && (B = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: kn
    }, He = null, Q0(
      e,
      c,
      B
    ), I && (J = B, I = t.containerInfo, I = (I.nodeType === 9 ? I : I.ownerDocument).__reactViewTransition, I != null && (J.count++, J.waitingForViewTransition = !0, J = xl.bind(J), I.finished.then(J, J))), J = (c & 62914560) === c ? ao - De() : (c & 4194048) === c ? W0 - De() : 0, J = pS(
      B,
      J
    ), J !== null)) {
      Rn = c, t.cancelPendingCommit = J(
        ug.bind(
          null,
          t,
          e,
          c,
          n,
          s,
          o,
          p,
          b,
          S,
          M,
          R,
          B,
          null,
          E,
          D
        )
      ), Ea(t, c, p, !M);
      return;
    }
    ug(
      t,
      e,
      c,
      n,
      s,
      o,
      p,
      b,
      S,
      M,
      R,
      B
    );
  }
  function f2(t) {
    for (var e = t; ; ) {
      var n = e.tag;
      if ((n === 0 || n === 11 || n === 15) && e.flags & 16384 && (n = e.updateQueue, n !== null && (n = n.stores, n !== null)))
        for (var s = 0; s < n.length; s++) {
          var o = n[s], c = o.getSnapshot;
          o = o.value;
          try {
            if (!Ue(c(), o)) return !1;
          } catch {
            return !1;
          }
        }
      if (n = e.child, e.subtreeFlags & 16384 && n !== null)
        n.return = e, e = n;
      else {
        if (e === t) break;
        for (; e.sibling === null; ) {
          if (e.return === null || e.return === t) return !0;
          e = e.return;
        }
        e.sibling.return = e.return, e = e.sibling;
      }
    }
    return !0;
  }
  function Ea(t, e, n, s) {
    e = Fh(t, e), e &= ~no, e &= ~ci, t.suspendedLanes |= e, t.pingedLanes &= ~e, s && (t.warmLanes |= e), s = t.expirationTimes;
    for (var o = e; 0 < o; ) {
      var c = 31 - Ve(o), p = 1 << c;
      s[c] = -1, o &= ~p;
    }
    n !== 0 && Ih(t, n, e);
  }
  function ro() {
    return (Mt & 6) === 0 ? (dl(0), !1) : !0;
  }
  function cf() {
    if (bt !== null) {
      if (Ot === 0)
        var t = bt.return;
      else
        t = bt, Pn = Fa = null, gu(t), Hi = null, Ps = 0, t = bt;
      for (; t !== null; )
        N0(t.alternate, t), t = t.return;
      bt = null;
    }
  }
  function ts(t, e) {
    var n = t.timeoutHandle;
    return n !== -1 && (t.timeoutHandle = -1, R2(n)), n = t.cancelPendingCommit, n !== null && (t.cancelPendingCommit = null, n()), Rn = 0, cf(), Ut = t, bt = n = Kn(t.current, null), St = e, Ot = 0, qe = null, Na = !1, Qi = Cs(t, e), sf = !1, Pi = Ye = no = ci = ka = Kt = 0, Me = ul = null, lf = !1, ea = Fh(t, e), pr(), n;
  }
  function ag(t, e) {
    gt = null, nt.H = Hr, e === Bi || e === kr ? (e = up(), Ot = 3) : e === au ? (e = up(), Ot = 4) : Ot = e === Cu ? 8 : e !== null && typeof e == "object" && typeof e.then == "function" ? 6 : 1, qe = e, bt === null && (Kt = 1, qr(
      t,
      Qe(e, t.current)
    ));
  }
  function ig() {
    var t = me.current;
    return t === null ? !0 : (St & 4194048) === St ? xe === null : (St & 62914560) === St || (St & 536870912) !== 0 ? t === xe : !1;
  }
  function sg() {
    var t = nt.H;
    return nt.H = Hr, t === null ? Hr : t;
  }
  function lg() {
    var t = nt.A;
    return nt.A = c2, t;
  }
  function oo() {
    Kt = 4, Na || (St & 4194048) !== St && me.current !== null || (Qi = !0), (ka & 134217727) === 0 && (ci & 134217727) === 0 || Ut === null || Ea(
      Ut,
      St,
      Ye,
      !1
    );
  }
  function uf(t, e, n) {
    var s = Mt;
    Mt |= 2;
    var o = sg(), c = lg();
    (Ut !== t || St !== e) && (so = null, ts(t, e)), e = !1;
    var p = Kt;
    t: do
      try {
        if (Ot !== 0 && bt !== null) {
          var b = bt, S = qe;
          switch (Ot) {
            case 8:
              cf(), p = 6;
              break t;
            case 3:
            case 2:
            case 9:
            case 6:
              me.current === null && (e = !0);
              var M = Ot;
              if (Ot = 0, qe = null, es(t, b, S, M), n && Qi) {
                p = 0;
                break t;
              }
              break;
            default:
              M = Ot, Ot = 0, qe = null, es(t, b, S, M);
          }
        }
        d2(), p = Kt;
        break;
      } catch (R) {
        ag(t, R);
      }
    while (!0);
    return e && t.shellSuspendCounter++, Pn = Fa = null, Mt = s, nt.H = o, nt.A = c, bt === null && (Ut = null, St = 0, pr()), p;
  }
  function d2() {
    for (; bt !== null; ) rg(bt);
  }
  function h2(t, e) {
    var n = Mt;
    Mt |= 2;
    var s = sg(), o = lg();
    Ut !== t || St !== e ? (so = null, io = De() + 500, ts(t, e)) : Qi = Cs(
      t,
      e
    );
    t: do
      try {
        if (Ot !== 0 && bt !== null) {
          e = bt;
          var c = qe;
          e: switch (Ot) {
            case 1:
              Ot = 0, qe = null, es(t, e, c, 1);
              break;
            case 2:
            case 9:
              if (op(c)) {
                Ot = 0, qe = null, og(e);
                break;
              }
              e = function() {
                Ot !== 2 && Ot !== 9 || Ut !== t || (Ot = 7), Vn(t);
              }, c.then(e, e);
              break t;
            case 3:
              Ot = 7;
              break t;
            case 4:
              Ot = 5;
              break t;
            case 7:
              op(c) ? (Ot = 0, qe = null, og(e)) : (Ot = 0, qe = null, es(t, e, c, 7));
              break;
            case 5:
              var p = null;
              switch (bt.tag) {
                case 26:
                  p = bt.memoizedState;
                case 5:
                case 27:
                  var b = bt;
                  if (p ? Ig(p) : b.stateNode.complete) {
                    Ot = 0, qe = null;
                    var S = b.sibling;
                    if (S !== null) bt = S;
                    else {
                      var M = b.return;
                      M !== null ? (bt = M, co(M)) : bt = null;
                    }
                    break e;
                  }
              }
              Ot = 0, qe = null, es(t, e, c, 5);
              break;
            case 6:
              Ot = 0, qe = null, es(t, e, c, 6);
              break;
            case 8:
              cf(), Kt = 6;
              break t;
            default:
              throw Error(r(462));
          }
        }
        m2();
        break;
      } catch (R) {
        ag(t, R);
      }
    while (!0);
    return Pn = Fa = null, nt.H = s, nt.A = o, Mt = n, bt !== null ? 0 : (Ut = null, St = 0, pr(), Kt);
  }
  function m2() {
    for (; bt !== null && !Cb(); )
      rg(bt);
  }
  function rg(t) {
    var e = T0(t.alternate, t, ea);
    t.memoizedProps = t.pendingProps, e === null ? co(t) : bt = e;
  }
  function og(t) {
    var e = t, n = e.alternate;
    switch (e.tag) {
      case 15:
      case 0:
        e = g0(
          n,
          e,
          e.pendingProps,
          e.type,
          void 0,
          St
        );
        break;
      case 11:
        e = g0(
          n,
          e,
          e.pendingProps,
          e.type.render,
          e.ref,
          St
        );
        break;
      case 5:
        gu(e);
        var s = e;
        s === re && (xt ? (wr(s), s.tag === 5 && s.stateNode != null && (qt = s.stateNode)) : (wr(s), xt = !0));
      default:
        N0(n, e), e = bt = Fm(e, ea), e = T0(n, e, ea);
    }
    t.memoizedProps = t.pendingProps, e === null ? co(t) : bt = e;
  }
  function es(t, e, n, s) {
    Pn = Fa = null, gu(e), Hi = null, Ps = 0;
    var o = e.return;
    try {
      if (e2(
        t,
        o,
        e,
        n,
        St
      )) {
        Kt = 1, qr(
          t,
          Qe(n, t.current)
        ), bt = null;
        return;
      }
    } catch (c) {
      if (o !== null) throw bt = o, c;
      Kt = 1, qr(
        t,
        Qe(n, t.current)
      ), bt = null;
      return;
    }
    e.flags & 32768 ? (xt || s === 1 ? t = !0 : Qi || (St & 536870912) !== 0 ? t = !1 : (Na = t = !0, (s === 2 || s === 9 || s === 3 || s === 6) && (s = me.current, s !== null && s.tag === 13 && (s.flags |= 16384))), cg(e, t)) : co(e);
  }
  function co(t) {
    var e = t;
    do {
      if ((e.flags & 32768) !== 0) {
        cg(
          e,
          Na
        );
        return;
      }
      t = e.return;
      var n = s2(
        e.alternate,
        e,
        ea
      );
      if (n !== null) {
        bt = n;
        return;
      }
      if (e = e.sibling, e !== null) {
        bt = e;
        return;
      }
      bt = e = t;
    } while (e !== null);
    Kt === 0 && (Kt = 5);
  }
  function cg(t, e) {
    do {
      var n = l2(t.alternate, t);
      if (n !== null) {
        n.flags &= 32767, bt = n;
        return;
      }
      if (n = t.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !e && (t = t.sibling, t !== null)) {
        bt = t;
        return;
      }
      bt = t = n;
    } while (t !== null);
    Kt = 6, bt = null;
  }
  function ug(t, e, n, s, o, c, p, b, S, M, R, B) {
    t.cancelPendingCommit = null;
    do
      uo();
    while ($t !== 0);
    if ((Mt & 6) !== 0) throw Error(r(327));
    if (e !== null) {
      if (e === t.current) throw Error(r(177));
      t === Ut && (bt = Ut = null, St = 0), ui = e, fn = t, Rn = n, of = o, I0 = s, p2(
        t,
        e,
        n,
        p,
        b,
        S,
        B
      );
    }
  }
  function p2(t, e, n, s, o, c, p) {
    var b = e.lanes | e.childLanes;
    if (rf = b, b |= Xc, qb(
      t,
      n,
      b,
      s,
      o,
      c
    ), Fi = null, (n & 335544064) === n ? (Wi = Gw(t), s = 10262) : (Wi = null, s = 10256), (e.subtreeFlags & s) !== 0 || (e.flags & s) !== 0 ? (t.callbackNode = null, t.callbackPriority = 0, w2(Wl, function() {
      return mf(), null;
    })) : (t.callbackNode = null, t.callbackPriority = 0), Pr = !1, s = (e.flags & 13878) !== 0, (e.subtreeFlags & 13878) !== 0 || s) {
      s = nt.T, nt.T = null, o = ft.p, ft.p = 2, c = Mt, Mt |= 4;
      try {
        r2(t, e, n);
      } finally {
        Mt = c, ft.p = o, nt.T = s;
      }
    }
    $t = 1, Pr ? Ji = q2(
      p,
      t.containerInfo,
      Wi,
      ff,
      df,
      v2,
      hf,
      mf,
      g2
    ) : (ff(), df(), hf());
  }
  function g2(t) {
    if ($t !== 0) {
      var e = fn.onRecoverableError;
      e(t, { componentStack: null });
    }
  }
  function v2() {
    $t === 3 && ($t = 0, Z0(ui, fn), $t = 4);
  }
  function ff() {
    if ($t === 1) {
      $t = 0;
      var t = fn, e = ui, n = Rn, s = (e.flags & 13878) !== 0;
      if ((e.subtreeFlags & 13878) !== 0 || s) {
        s = nt.T, nt.T = null;
        var o = ft.p;
        ft.p = 2;
        var c = Mt;
        Mt |= 4;
        try {
          rl = Wr = !1, X0(e, t, n), n = kf;
          var p = qm(t.containerInfo), b = n.focusedElem, S = n.selectionRange;
          if (p !== b && b && b.ownerDocument && Hm(
            b.ownerDocument.documentElement,
            b
          )) {
            if (S !== null && Bc(b)) {
              var M = S.start, R = S.end;
              if (R === void 0 && (R = M), "selectionStart" in b)
                b.selectionStart = M, b.selectionEnd = Math.min(
                  R,
                  b.value.length
                );
              else {
                var B = b.ownerDocument || document, E = B && B.defaultView || window;
                if (E.getSelection) {
                  var D = E.getSelection(), J = b.textContent.length, I = Math.min(S.start, J), vt = S.end === void 0 ? I : Math.min(S.end, J);
                  !D.extend && I > vt && (p = vt, vt = I, I = p);
                  var _ = Bm(
                    b,
                    I
                  ), j = Bm(
                    b,
                    vt
                  );
                  if (_ && j && (D.rangeCount !== 1 || D.anchorNode !== _.node || D.anchorOffset !== _.offset || D.focusNode !== j.node || D.focusOffset !== j.offset)) {
                    var z = B.createRange();
                    z.setStart(_.node, _.offset), D.removeAllRanges(), I > vt ? (D.addRange(z), D.extend(j.node, j.offset)) : (z.setEnd(j.node, j.offset), D.addRange(z));
                  }
                }
              }
            }
            for (B = [], D = b; D = D.parentNode; )
              D.nodeType === 1 && B.push({
                element: D,
                left: D.scrollLeft,
                top: D.scrollTop
              });
            for (typeof b.focus == "function" && b.focus(), b = 0; b < B.length; b++) {
              var U = B[b];
              U.element.scrollLeft = U.left, U.element.scrollTop = U.top;
            }
          }
          cs = !!Nf, kf = Nf = null;
        } finally {
          Mt = c, ft.p = o, nt.T = s;
        }
      }
      t.current = e, $t = 2;
    }
  }
  function df() {
    if ($t === 2) {
      $t = 0;
      var t = fn, e = ui, n = (e.flags & 8772) !== 0;
      if ((e.subtreeFlags & 8772) !== 0 || n) {
        n = nt.T, nt.T = null;
        var s = ft.p;
        ft.p = 2;
        var o = Mt;
        Mt |= 4;
        try {
          U0(t, e.alternate, e);
        } finally {
          Mt = o, ft.p = s, nt.T = n;
        }
      }
      $t = 3;
    }
  }
  function hf() {
    if ($t === 4 || $t === 3) {
      $t = 0;
      var t = Ji;
      Ji = null, zb();
      var e = fn, n = ui, s = Rn, o = I0, c = (s & 335544064) === s ? 10262 : 10256;
      if ((n.subtreeFlags & c) !== 0 || (n.flags & c) !== 0 ? $t = 5 : ($t = 0, ui = fn = null, fg(e, e.pendingLanes)), c = e.pendingLanes, c === 0 && (Aa = null), wc(s), n = n.stateNode, Re && typeof Re.onCommitFiberRoot == "function")
        try {
          Re.onCommitFiberRoot(
            Ms,
            n,
            void 0,
            (n.current.flags & 128) === 128
          );
        } catch {
        }
      if (o !== null) {
        n = nt.T, c = ft.p, ft.p = 2, nt.T = null;
        try {
          for (var p = e.onRecoverableError, b = 0; b < o.length; b++) {
            var S = o[b];
            p(S.value, {
              componentStack: S.stack
            });
          }
        } finally {
          nt.T = n, ft.p = c;
        }
      }
      if (o = Fi, p = Wi, Wi = null, o !== null && (Fi = null, p === null && (p = []), t !== null))
        for (S = 0; S < o.length; S++)
          n = (0, o[S])(
            p
          ), n !== void 0 && t.finished.finally(n);
      (Rn & 3) !== 0 && uo(), Vn(e), c = e.pendingLanes, (s & 261930) !== 0 && (c & 42) !== 0 ? e === lo ? fl++ : (fl = 0, lo = e) : (fl = 0, lo = null), dl(0);
    }
  }
  function fg(t, e) {
    (t.pooledCacheLanes &= e) === 0 && (e = t.pooledCache, e != null && (t.pooledCache = null, Zs(e)));
  }
  function uo() {
    return Ji !== null && (Ji.skipTransition(), Ji = null), ff(), df(), hf(), mf();
  }
  function mf() {
    if ($t !== 5) return !1;
    var t = fn, e = rf;
    rf = 0;
    var n = wc(Rn), s = nt.T, o = ft.p;
    try {
      ft.p = 32 > n ? 32 : n, nt.T = null, n = of, of = null;
      var c = fn, p = Rn;
      if ($t = 0, ui = fn = null, Rn = 0, (Mt & 6) !== 0) throw Error(r(331));
      var b = Mt;
      if (Mt |= 4, J0(c.current), K0(
        c,
        c.current,
        p,
        n
      ), Mt = b, dl(0, !1), Re && typeof Re.onPostCommitFiberRoot == "function")
        try {
          Re.onPostCommitFiberRoot(Ms, c);
        } catch {
        }
      return !0;
    } finally {
      ft.p = o, nt.T = s, fg(t, e);
    }
  }
  function dg(t, e, n) {
    e = Qe(n, e), e = Mu(t.stateNode, e, 2), t = xa(t, e, 2), t !== null && (zs(t, 2), Vn(t));
  }
  function Dt(t, e, n) {
    if (t.tag === 3)
      dg(t, t, n);
    else
      for (; e !== null; ) {
        if (e.tag === 3) {
          dg(
            e,
            t,
            n
          );
          break;
        } else if (e.tag === 1) {
          var s = e.stateNode;
          if (typeof e.type.getDerivedStateFromError == "function" || typeof s.componentDidCatch == "function" && (Aa === null || !Aa.has(s))) {
            t = Qe(n, t), n = o0(2), s = xa(e, n, 2), s !== null && (c0(
              n,
              s,
              e,
              t
            ), zs(s, 2), Vn(s));
            break;
          }
        }
        e = e.return;
      }
  }
  function pf(t, e, n) {
    var s = t.pingCache;
    if (s === null) {
      s = t.pingCache = new u2();
      var o = /* @__PURE__ */ new Set();
      s.set(e, o);
    } else
      o = s.get(e), o === void 0 && (o = /* @__PURE__ */ new Set(), s.set(e, o));
    o.has(n) || (sf = !0, o.add(n), t = y2.bind(null, t, e, n), e.then(t, t));
  }
  function y2(t, e, n) {
    var s = t.pingCache;
    s !== null && s.delete(e), t.pingedLanes |= t.suspendedLanes & n, t.warmLanes &= ~n, Ut === t && (St & n) === n && ((Kt === 4 || Kt === 3 && (St & 62914560) === St && 300 > De() - ao) && (Mt & 2) === 0 ? ts(t, 0) : no |= n, Pi === St && (Pi = 0)), Vn(t);
  }
  function hg(t, e) {
    e === 0 && (e = Wh()), t = Qa(t, e), t !== null && (zs(t, e), Vn(t));
  }
  function x2(t) {
    var e = t.memoizedState, n = 0;
    e !== null && (n = e.retryLane), hg(t, n);
  }
  function b2(t, e) {
    var n = 0;
    switch (t.tag) {
      case 31:
      case 13:
        var s = t.stateNode, o = t.memoizedState;
        o !== null && (n = o.retryLane);
        break;
      case 19:
        s = t.stateNode;
        break;
      case 22:
        s = t.stateNode._retryCache;
        break;
      default:
        throw Error(r(314));
    }
    s !== null && s.delete(e), hg(t, n);
  }
  function w2(t, e) {
    return vc(t, e);
  }
  var ns = null, as = null, gf = !1, fo = !1, vf = !1, _a = 0;
  function Vn(t) {
    t !== as && t.next === null && (as === null ? ns = as = t : as = as.next = t), fo = !0, gf || (gf = !0, T2());
  }
  function dl(t, e) {
    if (!vf && fo) {
      vf = !0;
      do
        for (var n = !1, s = ns; s !== null; ) {
          if (t !== 0) {
            var o = s.pendingLanes;
            if (o === 0) var c = 0;
            else {
              var p = s.suspendedLanes, b = s.pingedLanes;
              c = (1 << 31 - Ve(42 | t) + 1) - 1, c &= o & ~(p & ~b), c = c & 201326741 ? c & 201326741 | 1 : c ? c | 2 : 0;
            }
            c !== 0 && (n = !0, vg(s, c));
          } else
            c = St, c = nr(
              s,
              s === Ut ? c : 0,
              s.cancelPendingCommit !== null || s.timeoutHandle !== -1
            ), (c & 3) === 0 || Cs(s, c) || (n = !0, vg(s, c));
          s = s.next;
        }
      while (n);
      vf = !1;
    }
  }
  function S2() {
    mg();
  }
  function mg() {
    fo = gf = !1;
    var t = 0;
    _a !== 0 && D2() && (t = _a);
    for (var e = De(), n = null, s = ns; s !== null; ) {
      var o = s.next, c = pg(s, e);
      c === 0 ? (s.next = null, n === null ? ns = o : n.next = o, o === null && (as = n)) : (n = s, (t !== 0 || (c & 3) !== 0) && (fo = !0)), s = o;
    }
    $t !== 0 && $t !== 5 || dl(t), _a !== 0 && (_a = 0);
  }
  function pg(t, e) {
    for (var n = t.suspendedLanes, s = t.pingedLanes, o = t.expirationTimes, c = t.pendingLanes & -62914561; 0 < c; ) {
      var p = 31 - Ve(c), b = 1 << p, S = o[p];
      S === -1 ? ((b & n) === 0 || (b & s) !== 0) && (o[p] = Hb(b, e)) : S <= e && (t.expiredLanes |= b), c &= ~b;
    }
    if (e = Ut, n = St, n = nr(
      t,
      t === e ? n : 0,
      t.cancelPendingCommit !== null || t.timeoutHandle !== -1
    ), s = t.callbackNode, n === 0 || t === e && (Ot === 2 || Ot === 9) || t.cancelPendingCommit !== null)
      return s !== null && s !== null && yc(s), t.callbackNode = null, t.callbackPriority = 0;
    if ((n & 3) === 0 || Cs(t, n)) {
      if (e = n & -n, e === t.callbackPriority) return e;
      switch (s !== null && yc(s), wc(n)) {
        case 2:
        case 8:
          n = Ph;
          break;
        case 32:
          n = Wl;
          break;
        case 268435456:
          n = Jh;
          break;
        default:
          n = Wl;
      }
      return s = gg.bind(null, t), n = vc(n, s), t.callbackPriority = e, t.callbackNode = n, e;
    }
    return s !== null && s !== null && yc(s), t.callbackPriority = 2, t.callbackNode = null, 2;
  }
  function gg(t, e) {
    if ($t !== 0 && $t !== 5)
      return t.callbackNode = null, t.callbackPriority = 0, null;
    var n = t.callbackNode;
    if (uo() && t.callbackNode !== n)
      return null;
    var s = St;
    return s = nr(
      t,
      t === Ut ? s : 0,
      t.cancelPendingCommit !== null || t.timeoutHandle !== -1
    ), s === 0 ? null : (eg(t, s, e), pg(t, De()), t.callbackNode != null && t.callbackNode === n ? gg.bind(null, t) : null);
  }
  function vg(t, e) {
    if (uo()) return null;
    eg(t, e, !0);
  }
  function T2() {
    V2(function() {
      (Mt & 6) !== 0 ? vc(
        Qh,
        S2
      ) : mg();
    });
  }
  function yf() {
    if (_a === 0) {
      var t = ti;
      t === 0 && (t = Il, Il <<= 1, (Il & 261888) === 0 && (Il = 256)), _a = t;
    }
    return _a;
  }
  function yg(t) {
    return t == null || typeof t == "symbol" || typeof t == "boolean" ? null : typeof t == "function" ? t : rr(t);
  }
  function j2(t, e, n, s, o) {
    if (e === "submit" && n && n.stateNode === o) {
      var c = yg(
        (o[ke] || null).action
      ), p = s.submitter;
      p && (e = (e = p[ke] || null) ? yg(e.formAction) : p.getAttribute("formAction"), e !== null && (c = e, p = null));
      var b = new fr(
        "action",
        "action",
        null,
        s,
        o
      );
      t.push({
        event: b,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (s.defaultPrevented) {
                if (_a !== 0) {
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
    var bf = Gc[xf], N2 = bf.toLowerCase(), k2 = bf[0].toUpperCase() + bf.slice(1);
    rn(
      N2,
      "on" + k2
    );
  }
  rn(Xm, "onAnimationEnd"), rn($m, "onAnimationIteration"), rn(Zm, "onAnimationStart"), rn("dblclick", "onDoubleClick"), rn("focusin", "onFocus"), rn("focusout", "onBlur"), rn(Rw, "onTransitionRun"), rn(Vw, "onTransitionStart"), rn(Lw, "onTransitionCancel"), rn(Km, "onTransitionEnd"), Ni("onMouseEnter", ["mouseout", "mouseover"]), Ni("onMouseLeave", ["mouseout", "mouseover"]), Ni("onPointerEnter", ["pointerout", "pointerover"]), Ni("onPointerLeave", ["pointerout", "pointerover"]), $a(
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
  var hl = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), A2 = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(hl)
  );
  function xg(t, e) {
    e = (e & 4) !== 0;
    for (var n = 0; n < t.length; n++) {
      var s = t[n], o = s.event;
      s = s.listeners;
      t: {
        var c = void 0;
        if (e)
          for (var p = s.length - 1; 0 <= p; p--) {
            var b = s[p], S = b.instance, M = b.currentTarget;
            if (b = b.listener, S !== c && o.isPropagationStopped())
              break t;
            c = b, o.currentTarget = M;
            try {
              c(o);
            } catch (R) {
              mr(R);
            }
            o.currentTarget = null, c = S;
          }
        else
          for (p = 0; p < s.length; p++) {
            if (b = s[p], S = b.instance, M = b.currentTarget, b = b.listener, S !== c && o.isPropagationStopped())
              break t;
            c = b, o.currentTarget = M;
            try {
              c(o);
            } catch (R) {
              mr(R);
            }
            o.currentTarget = null, c = S;
          }
      }
    }
  }
  function wt(t, e) {
    var n = e[im];
    n === void 0 && (n = e[im] = /* @__PURE__ */ new Set());
    var s = t + "__bubble";
    n.has(s) || (bg(e, t, 2, !1), n.add(s));
  }
  function wf(t, e, n) {
    var s = 0;
    e && (s |= 4), bg(
      n,
      t,
      s,
      e
    );
  }
  var ho = "_reactListening" + Math.random().toString(36).slice(2);
  function Sf(t) {
    if (!t[ho]) {
      t[ho] = !0, rm.forEach(function(n) {
        n !== "selectionchange" && (A2.has(n) || wf(n, !1, t), wf(n, !0, t));
      });
      var e = t.nodeType === 9 ? t : t.ownerDocument;
      e === null || e[ho] || (e[ho] = !0, wf("selectionchange", !1, e));
    }
  }
  function bg(t, e, n, s) {
    switch (cv(e)) {
      case 2:
        var o = xS;
        break;
      case 8:
        o = bS;
        break;
      default:
        o = Yf;
    }
    n = o.bind(
      null,
      e,
      n,
      t
    ), o = void 0, !_c || e !== "touchstart" && e !== "touchmove" && e !== "wheel" || (o = !0), s ? o !== void 0 ? t.addEventListener(e, n, {
      capture: !0,
      passive: o
    }) : t.addEventListener(e, n, !0) : o !== void 0 ? t.addEventListener(e, n, {
      passive: o
    }) : t.addEventListener(e, n, !1);
  }
  function Tf(t, e, n, s, o) {
    var c = s;
    if ((e & 1) === 0 && (e & 2) === 0 && s !== null)
      t: for (; ; ) {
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
              continue t;
            }
            b = b.parentNode;
          }
        }
        s = s.return;
      }
    bm(function() {
      var M = c, R = Ac(n), B = [];
      t: {
        var E = Qm.get(t);
        if (E !== void 0) {
          var D = fr, J = t;
          switch (t) {
            case "keypress":
              if (cr(n) === 0) break t;
            case "keydown":
            case "keyup":
              D = fw;
              break;
            case "focusin":
              J = "focus", D = Oc;
              break;
            case "focusout":
              J = "blur", D = Oc;
              break;
            case "beforeblur":
            case "afterblur":
              D = Oc;
              break;
            case "click":
              if (n.button === 2) break t;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              D = Tm;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              D = Ib;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              D = gw;
              break;
            case Xm:
            case $m:
            case Zm:
              D = nw;
              break;
            case Km:
              D = yw;
              break;
            case "scroll":
            case "scrollend":
              D = Fb;
              break;
            case "wheel":
              D = bw;
              break;
            case "copy":
            case "cut":
            case "paste":
              D = iw;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              D = Nm;
              break;
            case "submit":
              D = mw;
              break;
            case "toggle":
            case "beforetoggle":
              D = Sw;
          }
          var I = (e & 4) !== 0, vt = !I && (t === "scroll" || t === "scrollend"), _ = I ? E !== null ? E + "Capture" : null : E;
          I = [];
          for (var j = M, z; j !== null; ) {
            var U = j;
            if (z = U.stateNode, U = U.tag, U !== 5 && U !== 26 && U !== 27 || z === null || _ === null || (U = Rs(j, _), U != null && I.push(
              ml(j, U, z)
            )), vt) break;
            j = j.return;
          }
          0 < I.length && (E = new D(
            E,
            J,
            null,
            n,
            R
          ), B.push({ event: E, listeners: I }));
        }
      }
      if ((e & 7) === 0) {
        t: {
          if (D = t === "mouseover" || t === "pointerover", E = t === "mouseout" || t === "pointerout", D && n !== kc && (J = n.relatedTarget || n.fromElement) && (Xa(J) || J[Si]))
            break t;
          (E || D) && (J = R.window === R ? R : (D = R.ownerDocument) ? D.defaultView || D.parentWindow : window, E ? (D = n.relatedTarget || n.toElement, E = M, D = D ? Xa(D) : null, D !== null && (vt = d(D), I = D.tag, D !== vt || I !== 5 && I !== 27 && I !== 6) && (D = null)) : (E = null, D = M), E !== D && (I = Tm, U = "onMouseLeave", _ = "onMouseEnter", j = "mouse", (t === "pointerout" || t === "pointerover") && (I = Nm, U = "onPointerLeave", _ = "onPointerEnter", j = "pointer"), vt = E == null ? J : Ds(E), z = D == null ? J : Ds(D), J = new I(
            U,
            j + "leave",
            E,
            n,
            R
          ), J.target = vt, J.relatedTarget = z, U = null, Xa(R) === M && (I = new I(
            _,
            j + "enter",
            D,
            n,
            R
          ), I.target = z, I.relatedTarget = vt, U = I), vt = U, I = E && D ? Y(
            E,
            D,
            E2
          ) : null, E !== null && wg(
            B,
            J,
            E,
            I,
            !1
          ), D !== null && vt !== null && wg(
            B,
            vt,
            D,
            I,
            !0
          )));
        }
        t: {
          if (E = M ? Ds(M) : window, D = E.nodeName && E.nodeName.toLowerCase(), D === "select" || D === "input" && E.type === "file")
            var F = Om;
          else if (Cm(E))
            if (Dm)
              F = zw;
            else {
              F = Mw;
              var Tt = _w;
            }
          else
            D = E.nodeName, !D || D.toLowerCase() !== "input" || E.type !== "checkbox" && E.type !== "radio" ? M && Nc(M.elementType) && (F = Om) : F = Cw;
          if (F && (F = F(t, M))) {
            zm(
              B,
              F,
              n,
              R
            );
            break t;
          }
          Tt && Tt(t, E, M);
        }
        switch (Tt = M ? Ds(M) : window, t) {
          case "focusin":
            (Cm(Tt) || Tt.contentEditable === "true") && (Ci = Tt, Hc = M, Gs = null);
            break;
          case "focusout":
            Gs = Hc = Ci = null;
            break;
          case "mousedown":
            qc = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            qc = !1, Ym(B, n, R);
            break;
          case "selectionchange":
            if (Dw) break;
          case "keydown":
          case "keyup":
            Ym(B, n, R);
        }
        var it;
        if (Rc)
          t: {
            switch (t) {
              case "compositionstart":
                var ut = "onCompositionStart";
                break t;
              case "compositionend":
                ut = "onCompositionEnd";
                break t;
              case "compositionupdate":
                ut = "onCompositionUpdate";
                break t;
            }
            ut = void 0;
          }
        else
          Mi ? _m(t, n) && (ut = "onCompositionEnd") : t === "keydown" && n.keyCode === 229 && (ut = "onCompositionStart");
        ut && (km && n.locale !== "ko" && (Mi || ut !== "onCompositionStart" ? ut === "onCompositionEnd" && Mi && (it = wm()) : (ua = R, Mc = "value" in ua ? ua.value : ua.textContent, Mi = !0)), Tt = mo(M, ut), 0 < Tt.length && (ut = new jm(
          ut,
          t,
          null,
          n,
          R
        ), B.push({ event: ut, listeners: Tt }), it ? ut.data = it : (it = Mm(n), it !== null && (ut.data = it)))), (it = jw ? Nw(t, n) : kw(t, n)) && (ut = mo(M, "onBeforeInput"), 0 < ut.length && (Tt = new jm(
          "onBeforeInput",
          "beforeinput",
          null,
          n,
          R
        ), B.push({
          event: Tt,
          listeners: ut
        }), Tt.data = it)), j2(
          B,
          t,
          M,
          n,
          R
        );
      }
      xg(B, e);
    });
  }
  function ml(t, e, n) {
    return {
      instance: t,
      listener: e,
      currentTarget: n
    };
  }
  function mo(t, e) {
    for (var n = e + "Capture", s = []; t !== null; ) {
      var o = t, c = o.stateNode;
      if (o = o.tag, o !== 5 && o !== 26 && o !== 27 || c === null || (o = Rs(t, n), o != null && s.unshift(
        ml(t, o, c)
      ), o = Rs(t, e), o != null && s.push(
        ml(t, o, c)
      )), t.tag === 3) return s;
      t = t.return;
    }
    return [];
  }
  function E2(t) {
    if (t === null) return null;
    do
      t = t.return;
    while (t && t.tag !== 5 && t.tag !== 27);
    return t || null;
  }
  function wg(t, e, n, s, o) {
    for (var c = e._reactName, p = []; n !== null && n !== s; ) {
      var b = n, S = b.alternate, M = b.stateNode;
      if (b = b.tag, S !== null && S === s) break;
      b !== 5 && b !== 26 && b !== 27 || M === null || (S = M, o ? (M = Rs(n, c), M != null && p.unshift(
        ml(n, M, S)
      )) : o || (M = Rs(n, c), M != null && p.push(
        ml(n, M, S)
      ))), n = n.return;
    }
    p.length !== 0 && t.push({ event: e, listeners: p });
  }
  var _2 = /\r\n?/g, M2 = /\u0000|\uFFFD/g;
  function Sg(t) {
    return (typeof t == "string" ? t : "" + t).replace(_2, `
`).replace(M2, "");
  }
  function Tg(t, e) {
    return e = Sg(e), Sg(t) === e;
  }
  function Rt(t, e, n, s, o, c) {
    switch (n) {
      case "children":
        if (typeof s == "string")
          e === "body" || e === "textarea" && s === "" || Ai(t, s);
        else if (typeof s == "number" || typeof s == "bigint")
          e !== "body" && Ai(t, "" + s);
        else return;
        break;
      case "className":
        lr(t, "class", s);
        break;
      case "tabIndex":
        lr(t, "tabindex", s);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        lr(t, n, s);
        break;
      case "style":
        ym(t, s, c);
        return;
      case "data":
        if (e !== "object") {
          lr(t, "data", s);
          break;
        }
      case "src":
      case "href":
        if (s === "" && (e !== "a" || n !== "href")) {
          t.removeAttribute(n);
          break;
        }
        if (s == null || typeof s == "function" || typeof s == "symbol" || typeof s == "boolean") {
          t.removeAttribute(n);
          break;
        }
        s = rr(s), t.setAttribute(n, s);
        break;
      case "action":
      case "formAction":
        if (typeof s == "function") {
          t.setAttribute(
            n,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof c == "function" && (n === "formAction" ? (e !== "input" && Rt(t, e, "name", o.name, o, null), Rt(
            t,
            e,
            "formEncType",
            o.formEncType,
            o,
            null
          ), Rt(
            t,
            e,
            "formMethod",
            o.formMethod,
            o,
            null
          ), Rt(
            t,
            e,
            "formTarget",
            o.formTarget,
            o,
            null
          )) : (Rt(t, e, "encType", o.encType, o, null), Rt(t, e, "method", o.method, o, null), Rt(t, e, "target", o.target, o, null)));
        if (s == null || typeof s == "symbol" || typeof s == "boolean") {
          t.removeAttribute(n);
          break;
        }
        s = rr(s), t.setAttribute(n, s);
        break;
      case "onClick":
        s != null && (t.onclick = kn);
        return;
      case "onScroll":
        s != null && wt("scroll", t);
        return;
      case "onScrollEnd":
        s != null && wt("scrollend", t);
        return;
      case "dangerouslySetInnerHTML":
        if (s != null) {
          if (typeof s != "object" || !("__html" in s))
            throw Error(r(61));
          if (n = s.__html, n != null) {
            if (o.children != null) throw Error(r(60));
            c?.__html !== n && (t.innerHTML = n);
          }
        }
        break;
      case "multiple":
        t.multiple = s && typeof s != "function" && typeof s != "symbol";
        break;
      case "muted":
        t.muted = s && typeof s != "function" && typeof s != "symbol";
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
          t.removeAttribute("xlink:href");
          break;
        }
        n = rr(s), t.setAttributeNS(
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
        s != null && typeof s != "function" && typeof s != "symbol" ? t.setAttribute(n, s) : t.removeAttribute(n);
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
        s && typeof s != "function" && typeof s != "symbol" ? t.setAttribute(n, "") : t.removeAttribute(n);
        break;
      case "capture":
      case "download":
        s === !0 ? t.setAttribute(n, "") : s !== !1 && s != null && typeof s != "function" && typeof s != "symbol" ? t.setAttribute(n, s) : t.removeAttribute(n);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        s != null && typeof s != "function" && typeof s != "symbol" && !isNaN(s) && 1 <= s ? t.setAttribute(n, s) : t.removeAttribute(n);
        break;
      case "rowSpan":
      case "start":
        s == null || typeof s == "function" || typeof s == "symbol" || isNaN(s) ? t.removeAttribute(n) : t.setAttribute(n, s);
        break;
      case "popover":
        wt("beforetoggle", t), wt("toggle", t), sr(t, "popover", s);
        break;
      case "xlinkActuate":
        Gn(
          t,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          s
        );
        break;
      case "xlinkArcrole":
        Gn(
          t,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          s
        );
        break;
      case "xlinkRole":
        Gn(
          t,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          s
        );
        break;
      case "xlinkShow":
        Gn(
          t,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          s
        );
        break;
      case "xlinkTitle":
        Gn(
          t,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          s
        );
        break;
      case "xlinkType":
        Gn(
          t,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          s
        );
        break;
      case "xmlBase":
        Gn(
          t,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          s
        );
        break;
      case "xmlLang":
        Gn(
          t,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          s
        );
        break;
      case "xmlSpace":
        Gn(
          t,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          s
        );
        break;
      case "is":
        sr(t, "is", s);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N")
          n = Pb.get(n) || n, sr(t, n, s);
        else return;
    }
    Et = !0;
  }
  function jf(t, e, n, s, o, c) {
    switch (n) {
      case "style":
        ym(t, s, c);
        return;
      case "dangerouslySetInnerHTML":
        if (s != null) {
          if (typeof s != "object" || !("__html" in s))
            throw Error(r(61));
          if (n = s.__html, n != null) {
            if (o.children != null) throw Error(r(60));
            c?.__html !== n && (t.innerHTML = n);
          }
        }
        break;
      case "children":
        if (typeof s == "string") Ai(t, s);
        else if (typeof s == "number" || typeof s == "bigint")
          Ai(t, "" + s);
        else return;
        break;
      case "onScroll":
        s != null && wt("scroll", t);
        return;
      case "onScrollEnd":
        s != null && wt("scrollend", t);
        return;
      case "onClick":
        s != null && (t.onclick = kn);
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
        if (!om.hasOwnProperty(n))
          t: {
            if (n[0] === "o" && n[1] === "n" && (o = n.endsWith("Capture"), c = n.slice(2, o ? n.length - 7 : void 0), e = t[ke] || null, e = e != null ? e[n] : null, typeof e == "function" && t.removeEventListener(c, e, o), typeof s == "function")) {
              typeof e != "function" && e !== null && (n in t ? t[n] = null : t.hasAttribute(n) && t.removeAttribute(n)), t.addEventListener(c, s, o);
              break t;
            }
            Et = !0, n in t ? t[n] = s : s === !0 ? t.setAttribute(n, "") : sr(t, n, s);
          }
        return;
    }
    Et = !0;
  }
  function ve(t, e, n) {
    switch (e) {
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
        wt("error", t), wt("load", t);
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
                  throw Error(r(137, e));
                default:
                  Rt(t, e, c, p, n, null);
              }
          }
        o && Rt(t, e, "srcSet", n.srcSet, n, null), s && Rt(t, e, "src", n.src, n, null);
        return;
      case "input":
        wt("invalid", t);
        var b = c = p = o = null, S = null, M = null;
        for (s in n)
          if (n.hasOwnProperty(s)) {
            var R = n[s];
            if (R != null)
              switch (s) {
                case "name":
                  o = R;
                  break;
                case "type":
                  p = R;
                  break;
                case "checked":
                  S = R;
                  break;
                case "defaultChecked":
                  M = R;
                  break;
                case "value":
                  c = R;
                  break;
                case "defaultValue":
                  b = R;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (R != null)
                    throw Error(r(137, e));
                  break;
                default:
                  Rt(t, e, s, R, n, null);
              }
          }
        mm(
          t,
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
        wt("invalid", t), s = p = c = null;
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
                Rt(t, e, o, b, n, null);
            }
        e = c, n = p, t.multiple = !!s, e != null ? ki(t, !!s, e, !1) : n != null && ki(t, !!s, n, !0);
        return;
      case "textarea":
        wt("invalid", t), c = o = s = null;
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
                if (b != null) throw Error(r(91));
                break;
              default:
                Rt(t, e, p, b, n, null);
            }
        gm(t, s, o, c);
        return;
      case "option":
        for (S in n)
          n.hasOwnProperty(S) && (s = n[S], s != null) && (S === "selected" ? t.selected = s && typeof s != "function" && typeof s != "symbol" : Rt(t, e, S, s, n, null));
        return;
      case "dialog":
        wt("beforetoggle", t), wt("toggle", t), wt("cancel", t), wt("close", t);
        break;
      case "iframe":
      case "object":
        wt("load", t);
        break;
      case "video":
      case "audio":
        for (s = 0; s < hl.length; s++)
          wt(hl[s], t);
        break;
      case "image":
        wt("error", t), wt("load", t);
        break;
      case "details":
        wt("toggle", t);
        break;
      case "embed":
      case "source":
      case "link":
        wt("error", t), wt("load", t);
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
                throw Error(r(137, e));
              default:
                Rt(t, e, M, s, n, null);
            }
        return;
      default:
        if (Nc(e)) {
          for (R in n)
            n.hasOwnProperty(R) && (s = n[R], s !== void 0 && jf(
              t,
              e,
              R,
              s,
              n,
              void 0
            ));
          return;
        }
    }
    for (b in n)
      n.hasOwnProperty(b) && (s = n[b], s != null && Rt(t, e, b, s, n, null));
  }
  var C2 = {};
  function z2(t, e, n, s) {
    switch (e) {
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
        var o = null, c = null, p = null, b = null, S = null, M = null, R = null;
        for (D in n) {
          var B = n[D];
          if (n.hasOwnProperty(D) && B != null)
            switch (D) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                S = B;
              default:
                s.hasOwnProperty(D) || Rt(t, e, D, null, s, B);
            }
        }
        for (var E in s) {
          var D = s[E];
          if (B = n[E], s.hasOwnProperty(E) && (D != null || B != null))
            switch (E) {
              case "type":
                D !== B && (Et = !0), c = D;
                break;
              case "name":
                D !== B && (Et = !0), o = D;
                break;
              case "checked":
                D !== B && (Et = !0), M = D;
                break;
              case "defaultChecked":
                D !== B && (Et = !0), R = D;
                break;
              case "value":
                D !== B && (Et = !0), p = D;
                break;
              case "defaultValue":
                D !== B && (Et = !0), b = D;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (D != null)
                  throw Error(r(137, e));
                break;
              default:
                D !== B && Rt(
                  t,
                  e,
                  E,
                  D,
                  s,
                  B
                );
            }
        }
        Tc(
          t,
          p,
          b,
          S,
          M,
          R,
          c,
          o
        );
        return;
      case "select":
        D = p = b = E = null;
        for (c in n)
          if (S = n[c], n.hasOwnProperty(c) && S != null)
            switch (c) {
              case "value":
                break;
              case "multiple":
                D = S;
              default:
                s.hasOwnProperty(c) || Rt(
                  t,
                  e,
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
                c !== S && (Et = !0), E = c;
                break;
              case "defaultValue":
                c !== S && (Et = !0), b = c;
                break;
              case "multiple":
                c !== S && (Et = !0), p = c;
              default:
                c !== S && Rt(
                  t,
                  e,
                  o,
                  c,
                  s,
                  S
                );
            }
        e = b, n = p, s = D, E != null ? ki(t, !!n, E, !1) : !!s != !!n && (e != null ? ki(t, !!n, e, !0) : ki(t, !!n, n ? [] : "", !1));
        return;
      case "textarea":
        D = E = null;
        for (b in n)
          if (o = n[b], n.hasOwnProperty(b) && o != null && !s.hasOwnProperty(b))
            switch (b) {
              case "value":
                break;
              case "children":
                break;
              default:
                Rt(t, e, b, null, s, o);
            }
        for (p in s)
          if (o = s[p], c = n[p], s.hasOwnProperty(p) && (o != null || c != null))
            switch (p) {
              case "value":
                o !== c && (Et = !0), E = o;
                break;
              case "defaultValue":
                o !== c && (Et = !0), D = o;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (o != null) throw Error(r(91));
                break;
              default:
                o !== c && Rt(t, e, p, o, s, c);
            }
        pm(t, E, D);
        return;
      case "option":
        for (var J in n)
          E = n[J], n.hasOwnProperty(J) && E != null && !s.hasOwnProperty(J) && (J === "selected" ? t.selected = !1 : Rt(
            t,
            e,
            J,
            null,
            s,
            E
          ));
        for (S in s)
          E = s[S], D = n[S], s.hasOwnProperty(S) && E !== D && (E != null || D != null) && (S === "selected" ? (E !== D && (Et = !0), t.selected = E && typeof E != "function" && typeof E != "symbol") : Rt(
            t,
            e,
            S,
            E,
            s,
            D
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
        for (var I in n)
          E = n[I], n.hasOwnProperty(I) && E != null && !s.hasOwnProperty(I) && Rt(t, e, I, null, s, E);
        for (M in s)
          if (E = s[M], D = n[M], s.hasOwnProperty(M) && E !== D && (E != null || D != null))
            switch (M) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (E != null)
                  throw Error(r(137, e));
                break;
              default:
                Rt(
                  t,
                  e,
                  M,
                  E,
                  s,
                  D
                );
            }
        return;
      default:
        if (Nc(e)) {
          for (var vt in n)
            E = n[vt], n.hasOwnProperty(vt) && E !== void 0 && !s.hasOwnProperty(vt) && jf(
              t,
              e,
              vt,
              void 0,
              s,
              E
            );
          for (R in s)
            E = s[R], D = n[R], !s.hasOwnProperty(R) || E === D || E === void 0 && D === void 0 || jf(
              t,
              e,
              R,
              E,
              s,
              D
            );
          return;
        }
    }
    for (var _ in n)
      E = n[_], n.hasOwnProperty(_) && E != null && !s.hasOwnProperty(_) && Rt(t, e, _, null, s, E);
    for (B in s)
      E = s[B], D = n[B], !s.hasOwnProperty(B) || E === D || E == null && D == null || Rt(t, e, B, E, s, D);
  }
  function jg(t) {
    switch (t) {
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
  function O2() {
    if (typeof performance.getEntriesByType == "function") {
      for (var t = 0, e = 0, n = performance.getEntriesByType("resource"), s = 0; s < n.length; s++) {
        var o = n[s], c = o.transferSize, p = o.initiatorType, b = o.duration;
        if (c && b && jg(p)) {
          for (p = 0, b = o.responseEnd, s += 1; s < n.length; s++) {
            var S = n[s], M = S.startTime;
            if (M > b) break;
            var R = S.transferSize, B = S.initiatorType;
            R && jg(B) && (S = S.responseEnd, p += R * (S < b ? 1 : (b - M) / (S - M)));
          }
          if (--s, e += 8 * (c + p) / (o.duration / 1e3), t++, 10 < t) break;
        }
      }
      if (0 < t) return e / t / 1e6;
    }
    return navigator.connection && (t = navigator.connection.downlink, typeof t == "number") ? t : 5;
  }
  var Nf = null, kf = null;
  function pl(t) {
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  function Ng(t) {
    switch (t) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function kg(t, e) {
    if (t === 0)
      switch (e) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
    return t === 1 && e === "foreignObject" ? 0 : t;
  }
  function Ag(t, e, n, s) {
    return n = pl(
      n
    ).createElement(t), n[de] = s, n[ke] = e, ve(n, t, e), le(n), n;
  }
  function Af(t, e) {
    return t === "textarea" || t === "noscript" || typeof e.children == "string" || typeof e.children == "number" || typeof e.children == "bigint" || typeof e.dangerouslySetInnerHTML == "object" && e.dangerouslySetInnerHTML !== null && e.dangerouslySetInnerHTML.__html != null;
  }
  var Ef = null;
  function D2() {
    var t = window.event;
    return t && t.type === "popstate" ? t === Ef ? !1 : (Ef = t, !0) : (Ef = null, !1);
  }
  var _f = typeof setTimeout == "function" ? setTimeout : void 0, R2 = typeof clearTimeout == "function" ? clearTimeout : void 0, Eg = typeof Promise == "function" ? Promise : void 0, _g = typeof requestAnimationFrame == "function" ? requestAnimationFrame : _f, V2 = typeof queueMicrotask == "function" ? queueMicrotask : typeof Eg < "u" ? function(t) {
    return Eg.resolve(null).then(t).catch(L2);
  } : _f;
  function L2(t) {
    setTimeout(function() {
      throw t;
    });
  }
  function Ma(t) {
    return t === "head";
  }
  function Mg(t, e) {
    var n = e, s = 0;
    do {
      var o = n.nextSibling;
      if (t.removeChild(n), o && o.nodeType === 8)
        if (n = o.data, n === "/$" || n === "/&") {
          if (s === 0) {
            t.removeChild(o), us(e);
            return;
          }
          s--;
        } else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&")
          s++;
        else if (n === "html")
          Lf(
            t.ownerDocument.documentElement
          );
        else if (n === "head") {
          n = t.ownerDocument.head, Lf(n);
          for (var c = n.firstChild; c; ) {
            var p = c.nextSibling, b = c.nodeName;
            c[Os] || b === "SCRIPT" || b === "STYLE" || b === "LINK" && c.rel.toLowerCase() === "stylesheet" || n.removeChild(c), c = p;
          }
        } else
          n === "body" && Lf(t.ownerDocument.body);
      n = o;
    } while (n);
    us(e);
  }
  function Cg(t, e) {
    var n = t;
    t = 0;
    do {
      var s = n.nextSibling;
      if (n.nodeType === 1 ? e ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (e ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), s && s.nodeType === 8)
        if (n = s.data, n === "/$") {
          if (t === 0) break;
          t--;
        } else
          n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || t++;
      n = s;
    } while (n);
  }
  function zg(t, e, n) {
    if (e = CSS.escape(e) !== e ? "r-" + btoa(e).replace(/=/g, "") : e, t.style.viewTransitionName = e, n != null && (t.style.viewTransitionClass = n), n = getComputedStyle(t), n.display === "inline") {
      if (e = t.getClientRects(), e.length === 1) var s = 1;
      else
        for (var o = s = 0; o < e.length; o++) {
          var c = e[o];
          0 < c.width && 0 < c.height && s++;
        }
      s === 1 && (t = t.style, t.display = e.length === 1 ? "inline-block" : "block", t.marginTop = "-" + n.paddingTop, t.marginBottom = "-" + n.paddingBottom);
    }
  }
  function Og(t, e) {
    t = t.style, e = e.style;
    var n = e != null ? e.hasOwnProperty("viewTransitionName") ? e.viewTransitionName : e.hasOwnProperty("view-transition-name") ? e["view-transition-name"] : null : null;
    t.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = e != null ? e.hasOwnProperty("viewTransitionClass") ? e.viewTransitionClass : e.hasOwnProperty("view-transition-class") ? e["view-transition-class"] : null : null, t.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), t.display === "inline-block" && (e == null ? t.display = t.margin = "" : (n = e.display, t.display = n == null || typeof n == "boolean" ? "" : n, n = e.margin, n != null ? t.margin = n : (n = e.hasOwnProperty("marginTop") ? e.marginTop : e["margin-top"], t.marginTop = n == null || typeof n == "boolean" ? "" : n, e = e.hasOwnProperty("marginBottom") ? e.marginBottom : e["margin-bottom"], t.marginBottom = e == null || typeof e == "boolean" ? "" : e)));
  }
  function U2(t, e, n) {
    return n = n.ownerDocument.defaultView, {
      rect: t,
      abs: e.position === "absolute" || e.position === "fixed",
      clip: e.clipPath !== "none" || e.overflow !== "visible" || e.filter !== "none" || e.mask !== "none" || e.mask !== "none" || e.borderRadius !== "0px",
      view: 0 <= t.bottom && 0 <= t.right && t.top <= n.innerHeight && t.left <= n.innerWidth
    };
  }
  function Mf(t) {
    var e = t.getBoundingClientRect(), n = getComputedStyle(t);
    return U2(e, n, t);
  }
  function B2(t) {
    return t.documentElement.clientHeight;
  }
  function H2(t) {
    this.addEventListener("load", t), this.addEventListener("error", t);
  }
  function q2(t, e, n, s, o, c, p, b, S) {
    var M = e.nodeType === 9 ? e : e.ownerDocument;
    try {
      var R = M.startViewTransition({
        update: function() {
          var E = M.defaultView, D = E.navigation && E.navigation.transition, J = M.fonts.status;
          s();
          var I = [];
          if (J === "loaded" && (B2(M), M.fonts.status === "loading" && I.push(M.fonts.ready)), J = I.length, t !== null)
            for (var vt = t.suspenseyImages, _ = 0, j = 0; j < vt.length; j++) {
              var z = vt[j];
              if (!z.complete) {
                var U = z.getBoundingClientRect();
                if (0 < U.bottom && 0 < U.right && U.top < E.innerHeight && U.left < E.innerWidth) {
                  if (_ += tv(z), _ > vo) {
                    I.length = J;
                    break;
                  }
                  z = new Promise(
                    H2.bind(z)
                  ), I.push(z);
                }
              }
            }
          if (0 < I.length)
            return E = Promise.race([
              Promise.all(I),
              new Promise(function(F) {
                return setTimeout(F, 500);
              })
            ]).then(o, o), (D ? Promise.allSettled([D.finished, E]) : E).then(c, c);
          if (o(), D)
            return D.finished.then(
              c,
              c
            );
          c();
        },
        types: n
      });
      M.__reactViewTransition = R;
      var B = [];
      return R.ready.then(
        function() {
          for (var E = M.documentElement.getAnimations({
            subtree: !0
          }), D = 0; D < E.length; D++) {
            var J = E[D], I = J.effect, vt = I.pseudoElement;
            if (vt != null && vt.startsWith("::view-transition")) {
              B.push(J), J = I.getKeyframes();
              for (var _ = vt = void 0, j = !0, z = 0; z < J.length; z++) {
                var U = J[z], F = U.width;
                if (vt === void 0) vt = F;
                else if (vt !== F) {
                  j = !1;
                  break;
                }
                if (F = U.height, _ === void 0) _ = F;
                else if (_ !== F) {
                  j = !1;
                  break;
                }
                delete U.width, delete U.height, U.transform === "none" && delete U.transform;
              }
              j && vt !== void 0 && _ !== void 0 && (I.setKeyframes(J), j = getComputedStyle(
                I.target,
                I.pseudoElement
              ), j.width !== vt || j.height !== _) && (j = J[0], j.width = vt, j.height = _, j = J[J.length - 1], j.width = vt, j.height = _, I.setKeyframes(J));
            }
          }
          p();
        },
        function(E) {
          M.__reactViewTransition === R && (M.__reactViewTransition = null);
          try {
            typeof E == "object" && E !== null && E.name === "InvalidStateError" && (E.message === "View transition was skipped because document visibility state is hidden." || E.message === "Skipping view transition because document visibility state has become hidden." || E.message === "Skipping view transition because viewport size changed." || E.message === "Transition was aborted because of invalid state") && (E = null), E !== null && S(E);
          } finally {
            s(), o(), p();
          }
        }
      ), R.finished.finally(function() {
        for (var E = 0; E < B.length; E++)
          B[E].cancel();
        M.__reactViewTransition === R && (M.__reactViewTransition = null), b();
      }), R;
    } catch {
      return s(), o(), p(), null;
    }
  }
  function fi(t, e) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + t + "(" + e + ")";
  }
  fi.prototype.animate = function(t, e) {
    return e = typeof e == "number" ? { duration: e } : Q({}, e), e.pseudoElement = this._selector, this._scope.animate(t, e);
  }, fi.prototype.getAnimations = function() {
    for (var t = this._scope, e = this._selector, n = t.getAnimations({ subtree: !0 }), s = [], o = 0; o < n.length; o++) {
      var c = n[o].effect;
      c !== null && c.target === t && c.pseudoElement === e && s.push(n[o]);
    }
    return s;
  }, fi.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function Dg(t) {
    return {
      name: t,
      group: new fi("group", t),
      imagePair: new fi("image-pair", t),
      old: new fi("old", t),
      new: new fi("new", t)
    };
  }
  function Xe(t) {
    this._fragmentFiber = t, this._observers = this._eventListeners = null;
  }
  Xe.prototype.addEventListener = function(t, e, n) {
    var s = null, o = null;
    if (!(n != null && typeof n != "boolean" && (s = n.signal || null, s !== null && s.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var c = this._eventListeners;
      if (Vg(c, t, e, n) === -1) {
        var p = this, b = e;
        n != null && typeof n != "boolean" && n.once === !0 && (b = function(S) {
          p.removeEventListener(
            t,
            e,
            n
          ), typeof e == "function" ? e.call(this, S) : e.handleEvent(S);
        }), s !== null && (o = p.removeEventListener.bind(
          p,
          t,
          e,
          n
        ), s.addEventListener("abort", o, { once: !0 }), o = s.removeEventListener.bind(s, "abort", o)), s = is(n), c.push({
          type: t,
          listener: e,
          optionsOrUseCapture: n,
          attachedListener: b,
          cleanup: o
        }), g(
          this._fragmentFiber.child,
          !1,
          Y2,
          t,
          b,
          s
        );
      }
      this._eventListeners = c;
    }
  };
  function Y2(t, e, n, s) {
    return C(t).addEventListener(
      e,
      n,
      s
    ), !1;
  }
  Xe.prototype.removeEventListener = function(t, e, n) {
    var s = this._eventListeners;
    if (s !== null && (e = Vg(
      s,
      t,
      e,
      n
    ), e !== -1)) {
      var o = s[e];
      n = o.attachedListener;
      var c = o.cleanup;
      o = is(o.optionsOrUseCapture), g(
        this._fragmentFiber.child,
        !1,
        G2,
        t,
        n,
        o
      ), s.splice(e, 1), c !== null && c();
    }
  };
  function G2(t, e, n, s) {
    return C(t).removeEventListener(
      e,
      n,
      s
    ), !1;
  }
  function is(t) {
    return t != null && typeof t != "boolean" && (t.once === !0 || t.signal instanceof AbortSignal) ? { capture: t.capture, passive: t.passive } : t;
  }
  function Rg(t) {
    return t == null ? "c=0" : typeof t == "boolean" ? "c=" + (t ? "1" : "0") : "c=" + (t.capture ? "1" : "0");
  }
  function Vg(t, e, n, s) {
    if (t.length === 0) return -1;
    s = Rg(s);
    for (var o = 0; o < t.length; o++) {
      var c = t[o];
      if (c.type === e && c.listener === n && Rg(c.optionsOrUseCapture) === s)
        return o;
    }
    return -1;
  }
  Xe.prototype.dispatchEvent = function(t) {
    var e = w(
      this._fragmentFiber
    );
    if (e === null) return !0;
    e = C(e);
    var n = this._eventListeners;
    if (n !== null && 0 < n.length || !t.bubbles) {
      var s = e.nodeType === 9 ? e.createComment("") : document.createTextNode("");
      if (n)
        for (var o = 0; o < n.length; o++) {
          var c = n[o];
          s.addEventListener(
            c.type,
            c.attachedListener,
            is(c.optionsOrUseCapture)
          );
        }
      if (e.appendChild(s), t = s.dispatchEvent(t), n)
        for (o = 0; o < n.length; o++)
          c = n[o], s.removeEventListener(
            c.type,
            c.attachedListener,
            is(c.optionsOrUseCapture)
          );
      return e.removeChild(s), t;
    }
    return e.dispatchEvent(t);
  }, Xe.prototype.focus = function(t) {
    g(
      this._fragmentFiber.child,
      !0,
      Lg,
      t,
      void 0,
      void 0
    );
  };
  function Lg(t, e) {
    return t.tag === 6 ? !1 : (t = C(t), eS(t, e));
  }
  Xe.prototype.focusLast = function(t) {
    var e = [];
    g(
      this._fragmentFiber.child,
      !0,
      Cf,
      e,
      void 0,
      void 0
    );
    for (var n = e.length - 1; 0 <= n && !Lg(e[n], t); n--) ;
  };
  function Cf(t, e) {
    return e.push(t), !1;
  }
  Xe.prototype.blur = function() {
    var t = w(
      this._fragmentFiber
    );
    t !== null && (t = C(t), t = pl(t).activeElement, t !== null && g(
      this._fragmentFiber.child,
      !1,
      X2,
      t,
      void 0,
      void 0
    ));
  };
  function X2(t, e) {
    return t.tag === 6 ? !1 : (t = C(t), t === e || t.contains(e) ? (e.blur(), !0) : !1);
  }
  Xe.prototype.observeUsing = function(t) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(t), g(
      this._fragmentFiber.child,
      !1,
      $2,
      t,
      void 0,
      void 0
    );
  };
  function $2(t, e) {
    return t.tag === 6 || (t = C(t), e.observe(t)), !1;
  }
  Xe.prototype.unobserveUsing = function(t) {
    var e = this._observers;
    if (e !== null && e.has(t)) {
      e.delete(t), g(
        this._fragmentFiber.child,
        !1,
        Z2,
        t,
        void 0,
        void 0
      );
      for (var n = e = 0; n < dn.length; n++) {
        var s = dn[n];
        s.fragmentInstance === this && s.observer === t ? t.unobserve(s.instance) : dn[e++] = s;
      }
      dn.length = e;
    }
  };
  function Z2(t, e) {
    return t.tag === 6 || (t = C(t), e.unobserve(t)), !1;
  }
  var dn = [], zf = !1;
  function K2(t, e, n) {
    dn.push({
      fragmentInstance: t,
      observer: e,
      instance: n
    }), zf || (zf = !0, nS(function() {
      zf = !1;
      var s = dn;
      dn = [];
      for (var o = 0; o < s.length; o++) {
        var c = s[o];
        c.observer.unobserve(c.instance);
      }
    }));
  }
  Xe.prototype.getClientRects = function() {
    var t = [];
    return g(
      this._fragmentFiber.child,
      !1,
      Q2,
      t,
      void 0,
      void 0
    ), t;
  };
  function Q2(t, e) {
    if (t.tag === 6) {
      t = t.stateNode;
      var n = t.ownerDocument.createRange();
      n.selectNodeContents(t), e.push.apply(e, n.getClientRects());
    } else
      t = C(t), e.push.apply(e, t.getClientRects());
    return !1;
  }
  Xe.prototype.getRootNode = function(t) {
    var e = w(
      this._fragmentFiber
    );
    return e === null ? this : C(e).getRootNode(t);
  }, Xe.prototype.compareDocumentPosition = function(t) {
    var e = w(
      this._fragmentFiber
    );
    if (e === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var n = [];
    g(
      this._fragmentFiber.child,
      !1,
      Cf,
      n,
      void 0,
      void 0
    );
    var s = C(e);
    if (n.length === 0) {
      if (n = s, T(this._fragmentFiber)) {
        t: {
          for (e = this._fragmentFiber.return; e !== null; ) {
            if (e.tag === 4) {
              e = e.stateNode.containerInfo;
              break t;
            }
            if (e.tag === 3 || e.tag === 5 || e.tag === 27)
              break;
            e = e.return;
          }
          e = null;
        }
        e != null && (n = e);
      }
      e = this._fragmentFiber;
      var o = s = n.compareDocumentPosition(t);
      return n === t ? o = Node.DOCUMENT_POSITION_CONTAINS : s & Node.DOCUMENT_POSITION_CONTAINED_BY && (n = A(e)[1], n === null ? o = Node.DOCUMENT_POSITION_PRECEDING : (t = C(n).compareDocumentPosition(
        t
      ), o = t === 0 || t & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), o |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    e = C(n[0]), o = C(n[n.length - 1]);
    var c = T(this._fragmentFiber) ? e.parentElement : s;
    if (c == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    s = c.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_CONTAINED_BY, c = c.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var p = e.compareDocumentPosition(t), b = o.compareDocumentPosition(t), S = p & Node.DOCUMENT_POSITION_CONTAINED_BY || b & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return b = s && c && p & Node.DOCUMENT_POSITION_FOLLOWING && b & Node.DOCUMENT_POSITION_PRECEDING, e = s && e === t || c && o === t || S || b ? Node.DOCUMENT_POSITION_CONTAINED_BY : !s && e === t || !c && o === t ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : p, e & Node.DOCUMENT_POSITION_DISCONNECTED || e & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || P2(
      e,
      this._fragmentFiber,
      n[0],
      n[n.length - 1],
      t
    ) ? e : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function P2(t, e, n, s, o) {
    var c = Xa(o);
    if (t & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (n = !!c)
        t: {
          for (; c !== null; ) {
            if (c.tag === 7 && (c === e || c.alternate === e)) {
              n = !0;
              break t;
            }
            c = c.return;
          }
          n = !1;
        }
      return n;
    }
    if (t & Node.DOCUMENT_POSITION_CONTAINS) {
      if (c === null)
        return c = o.ownerDocument, o === c || o === c.documentElement || o === c.body;
      t: {
        for (c = e, e = w(e); c !== null; ) {
          if (!(c.tag !== 5 && c.tag !== 3 && c.tag !== 27 || c !== e && c.alternate !== e)) {
            c = !0;
            break t;
          }
          c = c.return;
        }
        c = !1;
      }
      return c;
    }
    return t & Node.DOCUMENT_POSITION_PRECEDING ? ((e = !!c) && !(e = c === n) && (e = Y(
      n,
      c,
      K
    ), e === null ? e = !1 : (g(
      e,
      !0,
      L,
      c,
      n
    ), c = V, V = null, e = c !== null)), e) : t & Node.DOCUMENT_POSITION_FOLLOWING ? ((e = !!c) && !(e = c === s) && (e = Y(
      s,
      c,
      K
    ), e === null ? e = !1 : (g(
      e,
      !0,
      H,
      c,
      s
    ), c = V, q = V = null, e = c !== null)), e) : !1;
  }
  function Ug(t, e) {
    var n = t.ownerDocument.createRange();
    n.selectNodeContents(t), t = n.getBoundingClientRect(), window.scrollTo(
      window.scrollX + t.left,
      e ? window.scrollY + t.top : window.scrollY + t.bottom - window.innerHeight
    );
  }
  Xe.prototype.scrollIntoView = function(t) {
    if (typeof t == "object") throw Error(r(566));
    var e = [];
    g(
      this._fragmentFiber.child,
      !1,
      Cf,
      e,
      void 0,
      void 0
    );
    var n = t !== !1;
    if (e.length === 0) {
      var s = A(
        this._fragmentFiber
      );
      if (s = n ? s[1] || s[0] || w(this._fragmentFiber) : s[0] || s[1], s === null) return;
      if (s.tag === 6) {
        t = C(s), Ug(t, n);
        return;
      }
      if (s = C(s), s.nodeType !== 9) {
        if (s.nodeType === 11) {
          n = "host" in s ? s.host : null, n !== null && n.scrollIntoView(t);
          return;
        }
        s.scrollIntoView(t);
      }
    }
    for (s = n ? e.length - 1 : 0; s !== (n ? -1 : e.length); ) {
      var o = e[s];
      o.tag === 6 ? (o = C(o), Ug(o, n)) : C(o).scrollIntoView(t), s += n ? -1 : 1;
    }
  };
  function J2(t, e) {
    return t = C(t), Bg(t, e), !1;
  }
  function Bg(t, e) {
    t.reactFragments == null && (t.reactFragments = /* @__PURE__ */ new Set()), t.reactFragments.add(e);
  }
  function Hg(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var s = 0; s < n.length; s++) {
        var o = n[s];
        t.addEventListener(
          o.type,
          o.attachedListener,
          is(o.optionsOrUseCapture)
        );
      }
    t.nodeType !== 3 && (n = e._observers, n !== null && n.forEach(function(c) {
      for (var p = 0, b = 0; b < dn.length; b++) {
        var S = dn[b];
        (S.fragmentInstance !== e || S.observer !== c || S.instance !== t) && (dn[p++] = S);
      }
      dn.length = p, c.observe(t);
    }), Bg(t, e));
  }
  function F2(t, e) {
    var n = e._eventListeners;
    if (n !== null)
      for (var s = 0; s < n.length; s++) {
        var o = n[s];
        t.removeEventListener(
          o.type,
          o.attachedListener,
          is(o.optionsOrUseCapture)
        );
      }
    t.nodeType !== 3 && (n = e._observers, n !== null && n.forEach(function(c) {
      typeof c.rootMargin == "string" ? K2(
        e,
        c,
        t
      ) : c.unobserve(t);
    }), t.reactFragments != null && t.reactFragments.delete(e));
  }
  function Of(t) {
    var e = t.firstChild;
    for (e && e.nodeType === 10 && (e = e.nextSibling); e; ) {
      var n = e;
      switch (e = e.nextSibling, n.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          Of(n), ir(n);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (n.rel.toLowerCase() === "stylesheet") continue;
      }
      t.removeChild(n);
    }
  }
  function W2(t, e, n, s) {
    for (; t.nodeType === 1; ) {
      var o = n;
      if (t.nodeName.toLowerCase() !== e.toLowerCase()) {
        if (!s && (t.nodeName !== "INPUT" || t.type !== "hidden"))
          break;
      } else if (s) {
        if (!t[Os])
          switch (e) {
            case "meta":
              if (!t.hasAttribute("itemprop")) break;
              return t;
            case "link":
              if (c = t.getAttribute("rel"), c === "stylesheet" && t.hasAttribute("data-precedence"))
                break;
              if (c !== o.rel || t.getAttribute("href") !== (o.href == null || o.href === "" ? null : o.href) || t.getAttribute("crossorigin") !== (o.crossOrigin == null ? null : o.crossOrigin) || t.getAttribute("title") !== (o.title == null ? null : o.title))
                break;
              return t;
            case "style":
              if (t.hasAttribute("data-precedence")) break;
              return t;
            case "script":
              if (c = t.getAttribute("src"), (c !== (o.src == null ? null : o.src) || t.getAttribute("type") !== (o.type == null ? null : o.type) || t.getAttribute("crossorigin") !== (o.crossOrigin == null ? null : o.crossOrigin)) && c && t.hasAttribute("async") && !t.hasAttribute("itemprop"))
                break;
              return t;
            default:
              return t;
          }
      } else if (e === "input" && t.type === "hidden") {
        var c = o.name == null ? null : "" + o.name;
        if (o.type === "hidden" && t.getAttribute("name") === c)
          return t;
      } else return t;
      if (t = Ie(t.nextSibling), t === null) break;
    }
    return null;
  }
  function I2(t, e, n) {
    if (e === "") return null;
    for (; t.nodeType !== 3; )
      if ((t.nodeType !== 1 || t.nodeName !== "INPUT" || t.type !== "hidden") && !n || (t = Ie(t.nextSibling), t === null)) return null;
    return t;
  }
  function qg(t, e) {
    for (; t.nodeType !== 8; )
      if ((t.nodeType !== 1 || t.nodeName !== "INPUT" || t.type !== "hidden") && !e || (t = Ie(t.nextSibling), t === null)) return null;
    return t;
  }
  function Df(t) {
    return t.data === "$?" || t.data === "$~";
  }
  function Rf(t) {
    return t.data === "$!" || t.data === "$?" && t.ownerDocument.readyState !== "loading";
  }
  function tS(t, e) {
    var n = t.ownerDocument;
    if (t.data === "$~") t._reactRetry = e;
    else if (t.data !== "$?" || n.readyState !== "loading")
      e();
    else {
      var s = function() {
        e(), n.removeEventListener("DOMContentLoaded", s);
      };
      n.addEventListener("DOMContentLoaded", s), t._reactRetry = s;
    }
  }
  function Ie(t) {
    for (; t != null; t = t.nextSibling) {
      var e = t.nodeType;
      if (e === 1 || e === 3) break;
      if (e === 8) {
        if (e = t.data, e === "$" || e === "$!" || e === "$?" || e === "$~" || e === "&" || e === "F!" || e === "F")
          break;
        if (e === "/$" || e === "/&") return null;
      }
    }
    return t;
  }
  var Vf = null;
  function Yg(t) {
    t = t.nextSibling;
    for (var e = 0; t; ) {
      if (t.nodeType === 8) {
        var n = t.data;
        if (n === "/$" || n === "/&") {
          if (e === 0)
            return Ie(t.nextSibling);
          e--;
        } else
          n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || e++;
      }
      t = t.nextSibling;
    }
    return null;
  }
  function Gg(t) {
    t = t.previousSibling;
    for (var e = 0; t; ) {
      if (t.nodeType === 8) {
        var n = t.data;
        if (n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&") {
          if (e === 0) return t;
          e--;
        } else n !== "/$" && n !== "/&" || e++;
      }
      t = t.previousSibling;
    }
    return null;
  }
  function eS(t, e) {
    function n() {
      s = !0;
    }
    if (t.ownerDocument.activeElement === t) return !0;
    var s = !1;
    try {
      t.ownerDocument.addEventListener("focus", n, !0), (t.focus || HTMLElement.prototype.focus).call(t, e);
    } finally {
      t.ownerDocument.removeEventListener("focus", n, !0);
    }
    return s;
  }
  function nS(t) {
    _g(function() {
      _g(function(e) {
        return t(e);
      });
    });
  }
  function Xg(t, e, n) {
    switch (e = pl(n), t) {
      case "html":
        if (t = e.documentElement, !t) throw Error(r(452));
        return t;
      case "head":
        if (t = e.head, !t) throw Error(r(453));
        return t;
      case "body":
        if (t = e.body, !t) throw Error(r(454));
        return t;
      default:
        throw Error(r(451));
    }
  }
  function $g(t, e, n) {
    for (var s in n) {
      var o = n[s];
      n.hasOwnProperty(s) && o != null && Rt(t, e, s, null, C2, o);
    }
    n.dangerouslySetInnerHTML != null && (t.textContent = ""), t.onclick === kn && (t.onclick = null), ir(t);
  }
  function Lf(t) {
    for (var e = t.attributes; e.length; )
      t.removeAttributeNode(e[0]);
    ir(t);
  }
  var tn = /* @__PURE__ */ new Map(), Zg = /* @__PURE__ */ new Set();
  function gl(t) {
    if (typeof t.getRootNode == "function") {
      var e = t.getRootNode();
      if (e.nodeType === 9 || e.nodeType === 11) return e;
    }
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  var na = ft.d;
  ft.d = {
    f: aS,
    r: iS,
    D: sS,
    C: lS,
    L: rS,
    m: oS,
    X: uS,
    S: cS,
    M: fS
  };
  function aS() {
    var t = na.f(), e = ro();
    return t || e;
  }
  function iS(t) {
    var e = Ti(t);
    e !== null && e.tag === 5 && e.type === "form" ? Qp(e) : na.r(t);
  }
  var ss = typeof document > "u" ? null : document;
  function Kg(t, e, n) {
    var s = ss;
    if (s && typeof e == "string" && e) {
      var o = Ze(e);
      o = 'link[rel="' + t + '"][href="' + o + '"]', typeof n == "string" && (o += '[crossorigin="' + n + '"]'), Zg.has(o) || (Zg.add(o), t = { rel: t, crossOrigin: n, href: e }, s.querySelector(o) === null && (e = s.createElement("link"), ve(e, "link", t), le(e), s.head.appendChild(e)));
    }
  }
  function sS(t) {
    na.D(t), Kg("dns-prefetch", t, null);
  }
  function lS(t, e) {
    na.C(t, e), Kg("preconnect", t, e);
  }
  function rS(t, e, n) {
    na.L(t, e, n);
    var s = ss;
    if (s && t && e) {
      var o = 'link[rel="preload"][as="' + Ze(e) + '"]';
      e === "image" && n && n.imageSrcSet ? (o += '[imagesrcset="' + Ze(
        n.imageSrcSet
      ) + '"]', typeof n.imageSizes == "string" && (o += '[imagesizes="' + Ze(
        n.imageSizes
      ) + '"]')) : o += '[href="' + Ze(t) + '"]';
      var c = o;
      switch (e) {
        case "style":
          c = ls(t);
          break;
        case "script":
          c = rs(t);
      }
      if (!(tn.has(c) || (t = Q(
        {
          rel: "preload",
          href: e === "image" && n && n.imageSrcSet ? void 0 : t,
          as: e
        },
        n
      ), tn.set(c, t), s.querySelector(o) !== null || e === "style" && s.querySelector(vl(c)) || e === "script" && s.querySelector(yl(c))))) {
        var p = s.createElement("link");
        ve(p, "link", t), e === "style" && (p[ar] = !0, p.onload = p.onerror = function() {
          lm(p);
        }), le(p), s.head.appendChild(p);
      }
    }
  }
  function oS(t, e) {
    na.m(t, e);
    var n = ss;
    if (n && t) {
      var s = e && typeof e.as == "string" ? e.as : "script", o = 'link[rel="modulepreload"][as="' + Ze(s) + '"][href="' + Ze(t) + '"]', c = o;
      switch (s) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          c = rs(t);
      }
      if (!tn.has(c) && (t = Q({ rel: "modulepreload", href: t }, e), tn.set(c, t), n.querySelector(o) === null)) {
        switch (s) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (n.querySelector(yl(c)))
              return;
        }
        s = n.createElement("link"), ve(s, "link", t), le(s), n.head.appendChild(s);
      }
    }
  }
  function cS(t, e, n) {
    na.S(t, e, n);
    var s = ss;
    if (s && t) {
      var o = ji(s).hoistableStyles, c = ls(t);
      e = e || "default";
      var p = o.get(c);
      if (!p) {
        var b = { loading: 0, preload: null };
        if (p = s.querySelector(
          vl(c)
        ))
          b.loading = 5;
        else {
          t = Q(
            { rel: "stylesheet", href: t, "data-precedence": e },
            n
          ), (n = tn.get(c)) && Uf(t, n);
          var S = p = s.createElement("link");
          le(S), ve(S, "link", t), S._p = new Promise(function(M, R) {
            S.onload = M, S.onerror = R;
          }), S.addEventListener("load", function() {
            b.loading |= 1;
          }), S.addEventListener("error", function() {
            b.loading |= 2;
          }), b.loading |= 4, po(p, e, s);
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
  function uS(t, e) {
    na.X(t, e);
    var n = ss;
    if (n && t) {
      var s = ji(n).hoistableScripts, o = rs(t), c = s.get(o);
      c || (c = n.querySelector(yl(o)), c || (t = Q({ src: t, async: !0 }, e), (e = tn.get(o)) && Bf(t, e), c = n.createElement("script"), le(c), ve(c, "link", t), n.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, s.set(o, c));
    }
  }
  function fS(t, e) {
    na.M(t, e);
    var n = ss;
    if (n && t) {
      var s = ji(n).hoistableScripts, o = rs(t), c = s.get(o);
      c || (c = n.querySelector(yl(o)), c || (t = Q({ src: t, async: !0, type: "module" }, e), (e = tn.get(o)) && Bf(t, e), c = n.createElement("script"), le(c), ve(c, "link", t), n.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, s.set(o, c));
    }
  }
  function Qg(t, e, n, s) {
    var o = (o = ra.current) ? gl(o) : null;
    if (!o) throw Error(r(446));
    switch (t) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof n.precedence == "string" && typeof n.href == "string" ? (n = ls(n.href), e = ji(
          o
        ).hoistableStyles, s = e.get(n), s || (s = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, e.set(n, s)), s) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
          t = ls(n.href);
          var c = ji(
            o
          ).hoistableStyles, p = c.get(t);
          if (p || (o = o.ownerDocument || o, p = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, c.set(t, p), (c = o.querySelector(
            vl(t)
          )) ? c._p || (p.instance = c, p.state.loading = 5) : (c = tn.get(t), c || (c = {
            rel: "preload",
            as: "style",
            href: n.href,
            crossOrigin: n.crossOrigin,
            integrity: n.integrity,
            media: n.media,
            hrefLang: n.hrefLang,
            referrerPolicy: n.referrerPolicy
          }, tn.set(t, c)), dS(
            o,
            t,
            c,
            p.state
          ))), e && s === null)
            throw Error(r(528, ""));
          return p;
        }
        if (e && s !== null)
          throw Error(r(529, ""));
        return null;
      case "script":
        return e = n.async, n = n.src, typeof n == "string" && e && typeof e != "function" && typeof e != "symbol" ? (n = rs(n), e = ji(
          o
        ).hoistableScripts, s = e.get(n), s || (s = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, e.set(n, s)), s) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(r(444, t));
    }
  }
  function ls(t) {
    return 'href="' + Ze(t) + '"';
  }
  function vl(t) {
    return 'link[rel="stylesheet"][' + t + "]";
  }
  function Pg(t) {
    return Q({}, t, {
      "data-precedence": t.precedence,
      precedence: null
    });
  }
  function dS(t, e, n, s) {
    if (e = t.querySelector(
      'link[rel="preload"][as="style"][' + e + "]"
    )) {
      if (e[ar] !== !0) {
        s.loading = 1;
        return;
      }
    } else
      e = t.createElement("link"), e[ar] = !0, e.onload = e.onerror = lm.bind(null, e), ve(e, "link", n), le(e), t.head.appendChild(e);
    s.preload = e, e.addEventListener("load", function() {
      return s.loading |= 1;
    }), e.addEventListener("error", function() {
      return s.loading |= 2;
    });
  }
  function rs(t) {
    return '[src="' + Ze(t) + '"]';
  }
  function yl(t) {
    return "script[async]" + t;
  }
  function Jg(t, e, n) {
    if (e.count++, e.instance === null)
      switch (e.type) {
        case "style":
          var s = t.querySelector(
            'style[data-href~="' + Ze(n.href) + '"]'
          );
          if (s)
            return e.instance = s, le(s), s;
          var o = Q({}, n, {
            "data-href": n.href,
            "data-precedence": n.precedence,
            href: null,
            precedence: null
          });
          return s = (t.ownerDocument || t).createElement(
            "style"
          ), le(s), ve(s, "style", o), po(s, n.precedence, t), e.instance = s;
        case "stylesheet":
          o = ls(n.href);
          var c = t.querySelector(
            vl(o)
          );
          if (c)
            return e.state.loading |= 4, e.instance = c, le(c), c;
          s = Pg(n), (o = tn.get(o)) && Uf(s, o), c = (t.ownerDocument || t).createElement("link"), le(c);
          var p = c;
          return p._p = new Promise(function(b, S) {
            p.onload = b, p.onerror = S;
          }), ve(c, "link", s), e.state.loading |= 4, po(c, n.precedence, t), e.instance = c;
        case "script":
          return c = rs(n.src), (o = t.querySelector(
            yl(c)
          )) ? (e.instance = o, le(o), o) : (s = n, (o = tn.get(c)) && (s = Q({}, n), Bf(s, o)), t = t.ownerDocument || t, o = t.createElement("script"), le(o), ve(o, "link", s), t.head.appendChild(o), e.instance = o);
        case "void":
          return null;
        default:
          throw Error(r(443, e.type));
      }
    else
      e.type === "stylesheet" && (e.state.loading & 4) === 0 && (s = e.instance, e.state.loading |= 4, po(s, n.precedence, t));
    return e.instance;
  }
  function po(t, e, n) {
    for (var s = n.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), o = s.length ? s[s.length - 1] : null, c = o, p = 0; p < s.length; p++) {
      var b = s[p];
      if (b.dataset.precedence === e) c = b;
      else if (c !== o) break;
    }
    c ? c.parentNode.insertBefore(t, c.nextSibling) : (e = n.nodeType === 9 ? n.head : n, e.insertBefore(t, e.firstChild));
  }
  function Uf(t, e) {
    t.crossOrigin == null && (t.crossOrigin = e.crossOrigin), t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy), t.title == null && (t.title = e.title);
  }
  function Bf(t, e) {
    t.crossOrigin == null && (t.crossOrigin = e.crossOrigin), t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy), t.integrity == null && (t.integrity = e.integrity);
  }
  var go = null;
  function Fg(t, e, n) {
    if (go === null) {
      var s = /* @__PURE__ */ new Map(), o = go = /* @__PURE__ */ new Map();
      o.set(n, s);
    } else
      o = go, s = o.get(n), s || (s = /* @__PURE__ */ new Map(), o.set(n, s));
    if (s.has(t)) return s;
    for (s.set(t, null), n = n.getElementsByTagName(t), o = 0; o < n.length; o++) {
      var c = n[o];
      if (!(c[Os] || c[de] || t === "link" && c.getAttribute("rel") === "stylesheet") && c.namespaceURI !== "http://www.w3.org/2000/svg") {
        var p = c.getAttribute(e) || "";
        p = t + p;
        var b = s.get(p);
        b ? b.push(c) : s.set(p, [c]);
      }
    }
    return s;
  }
  function Hf(t, e, n) {
    t = t.ownerDocument || t, t.head.insertBefore(
      n,
      e === "title" ? t.querySelector("head > title") : null
    );
  }
  function hS(t, e, n) {
    if (n === 1 || e.itemProp != null) return !1;
    switch (t) {
      case "meta":
      case "title":
        return !0;
      case "style":
        if (typeof e.precedence != "string" || typeof e.href != "string" || e.href === "")
          break;
        return !0;
      case "link":
        if (typeof e.rel != "string" || typeof e.href != "string" || e.href === "" || e.onLoad || e.onError)
          break;
        return e.rel === "stylesheet" ? (t = e.disabled, typeof e.precedence == "string" && t == null) : !0;
      case "script":
        if (e.async && typeof e.async != "function" && typeof e.async != "symbol" && !e.onLoad && !e.onError && e.src && typeof e.src == "string")
          return !0;
    }
    return !1;
  }
  function Wg(t, e) {
    return t === "img" && e.src != null && e.src !== "" && e.onLoad == null && e.loading !== "lazy";
  }
  function Ig(t) {
    return !(t.type === "stylesheet" && (t.state.loading & 3) === 0);
  }
  function tv(t) {
    return (t.width || 100) * (t.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function ev(t, e) {
    typeof e.decode == "function" && (t.imgCount++, e.complete || (t.imgBytes += tv(e), t.suspenseyImages.push(e)), t = gS.bind(t), e.decode().then(t, t));
  }
  function mS(t, e, n, s) {
    if (n.type === "stylesheet" && (typeof s.media != "string" || matchMedia(s.media).matches !== !1) && (n.state.loading & 4) === 0) {
      if (n.instance === null) {
        var o = ls(s.href), c = e.querySelector(
          vl(o)
        );
        if (c) {
          e = c._p, e !== null && typeof e == "object" && typeof e.then == "function" && (t.count++, t = xl.bind(t), e.then(t, t)), n.state.loading |= 4, n.instance = c, le(c);
          return;
        }
        c = e.ownerDocument || e, s = Pg(s), (o = tn.get(o)) && Uf(s, o), c = c.createElement("link"), le(c);
        var p = c;
        p._p = new Promise(function(b, S) {
          p.onload = b, p.onerror = S;
        }), ve(c, "link", s), n.instance = c;
      }
      t.stylesheets === null && (t.stylesheets = /* @__PURE__ */ new Map()), t.stylesheets.set(n, e), (e = n.state.preload) && (n.state.loading & 3) === 0 && (t.count++, n = xl.bind(t), e.addEventListener("load", n), e.addEventListener("error", n));
    }
  }
  var vo = 0;
  function pS(t, e) {
    return t.stylesheets && t.count === 0 && xo(t, t.stylesheets), 0 < t.count || 0 < t.imgCount ? function(n) {
      var s = setTimeout(function() {
        if (t.stylesheets && xo(t, t.stylesheets), t.unsuspend) {
          var c = t.unsuspend;
          t.unsuspend = null, c();
        }
      }, 6e4 + e);
      0 < t.imgBytes && vo === 0 && (vo = 62500 * O2());
      var o = setTimeout(
        function() {
          if (t.waitingForImages = !1, t.count === 0 && (t.stylesheets && xo(t, t.stylesheets), t.unsuspend)) {
            var c = t.unsuspend;
            t.unsuspend = null, c();
          }
        },
        (t.imgBytes > vo ? 50 : 800) + e
      );
      return t.unsuspend = n, function() {
        t.unsuspend = null, clearTimeout(s), clearTimeout(o);
      };
    } : null;
  }
  function nv(t) {
    if (t.count === 0 && (t.imgCount === 0 || !t.waitingForImages)) {
      if (t.stylesheets) xo(t, t.stylesheets);
      else if (t.unsuspend) {
        var e = t.unsuspend;
        t.unsuspend = null, e();
      }
    }
  }
  function xl() {
    this.count--, nv(this);
  }
  function gS() {
    this.imgCount--, nv(this);
  }
  var yo = null;
  function xo(t, e) {
    t.stylesheets = null, t.unsuspend !== null && (t.count++, yo = /* @__PURE__ */ new Map(), e.forEach(vS, t), yo = null, xl.call(t));
  }
  function vS(t, e) {
    if (!(e.state.loading & 4)) {
      var n = yo.get(t);
      if (n) var s = n.get(null);
      else {
        n = /* @__PURE__ */ new Map(), yo.set(t, n);
        for (var o = t.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), c = 0; c < o.length; c++) {
          var p = o[c];
          (p.nodeName === "LINK" || p.getAttribute("media") !== "not all") && (n.set(p.dataset.precedence, p), s = p);
        }
        s && n.set(null, s);
      }
      o = e.instance, p = o.getAttribute("data-precedence"), c = n.get(p) || s, c === s && n.set(null, o), n.set(p, o), this.count++, s = xl.bind(this), o.addEventListener("load", s), o.addEventListener("error", s), c ? c.parentNode.insertBefore(o, c.nextSibling) : (t = t.nodeType === 9 ? t.head : t, t.insertBefore(o, t.firstChild)), e.state.loading |= 4;
    }
  }
  var os = {
    $$typeof: Ct,
    Provider: null,
    Consumer: null,
    _currentValue: qn,
    _currentValue2: qn,
    _threadCount: 0
  };
  function yS(t, e, n, s, o, c, p, b, S) {
    this.tag = 1, this.containerInfo = t, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = xc(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = xc(0), this.hiddenUpdates = xc(null), this.identifierPrefix = s, this.onUncaughtError = o, this.onCaughtError = c, this.onRecoverableError = p, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = S, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function av(t, e, n, s, o, c, p, b, S, M, R, B) {
    return t = new yS(
      t,
      e,
      n,
      p,
      S,
      M,
      R,
      B,
      b
    ), e = 1, c === !0 && (e |= 24), c = Ae(3, null, null, e), t.current = c, c.stateNode = t, e = tu(), e.refCount++, t.pooledCache = e, e.refCount++, c.memoizedState = {
      element: s,
      isDehydrated: n,
      cache: e
    }, iu(c), t;
  }
  function iv(t) {
    return t ? (t = Di, t) : Di;
  }
  function sv(t, e, n, s, o, c) {
    o = iv(o), s.context === null ? s.context = o : s.pendingContext = o, s = ya(e), s.payload = { element: n }, c = c === void 0 ? null : c, c !== null && (s.callback = c), n = xa(t, s, e), n !== null && (Ce(n, t, e), Js(n, t, e));
  }
  function lv(t, e) {
    if (t = t.memoizedState, t !== null && t.dehydrated !== null) {
      var n = t.retryLane;
      t.retryLane = n !== 0 && n < e ? n : e;
    }
  }
  function qf(t, e) {
    lv(t, e), (t = t.alternate) && lv(t, e);
  }
  function rv(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = Qa(t, 67108864);
      e !== null && Ce(e, t, 67108864), qf(t, 67108864);
    }
  }
  function ov(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = Ge();
      e = bc(e);
      var n = Qa(t, e);
      n !== null && Ce(n, t, e), qf(t, e);
    }
  }
  var cs = !0;
  function xS(t, e, n, s) {
    var o = nt.T;
    nt.T = null;
    var c = ft.p;
    try {
      ft.p = 2, Yf(t, e, n, s);
    } finally {
      ft.p = c, nt.T = o;
    }
  }
  function bS(t, e, n, s) {
    var o = nt.T;
    nt.T = null;
    var c = ft.p;
    try {
      ft.p = 8, Yf(t, e, n, s);
    } finally {
      ft.p = c, nt.T = o;
    }
  }
  function Yf(t, e, n, s) {
    if (cs) {
      var o = Gf(s);
      if (o === null)
        Tf(
          t,
          e,
          s,
          bo,
          n
        ), uv(t, s);
      else if (SS(
        o,
        t,
        e,
        n,
        s
      ))
        s.stopPropagation();
      else if (uv(t, s), e & 4 && -1 < wS.indexOf(t)) {
        for (; o !== null; ) {
          var c = Ti(o);
          if (c !== null)
            switch (c.tag) {
              case 3:
                if (c = c.stateNode, c.current.memoizedState.isDehydrated) {
                  var p = Ga(c.pendingLanes);
                  if (p !== 0) {
                    var b = c;
                    for (b.pendingLanes |= 2, b.entangledLanes |= 2; p; ) {
                      var S = 1 << 31 - Ve(p);
                      b.entanglements[1] |= S, p &= ~S;
                    }
                    Vn(c), (Mt & 6) === 0 && (io = De() + 500, dl(0));
                  }
                }
                break;
              case 31:
              case 13:
                b = Qa(c, 2), b !== null && Ce(b, c, 2), ro(), qf(c, 2);
            }
          if (c = Gf(s), c === null && Tf(
            t,
            e,
            s,
            bo,
            n
          ), c === o) break;
          o = c;
        }
        o !== null && s.stopPropagation();
      } else
        Tf(
          t,
          e,
          s,
          null,
          n
        );
    }
  }
  function Gf(t) {
    return t = Ac(t), Xf(t);
  }
  var bo = null;
  function Xf(t) {
    if (bo = null, t = Xa(t), t !== null) {
      var e = d(t);
      if (e === null) t = null;
      else {
        var n = e.tag;
        if (n === 13) {
          if (t = h(e), t !== null) return t;
          t = null;
        } else if (n === 31) {
          if (t = m(e), t !== null) return t;
          t = null;
        } else if (n === 3) {
          if (e.stateNode.current.memoizedState.isDehydrated)
            return e.tag === 3 ? e.stateNode.containerInfo : null;
          t = null;
        } else e !== t && (t = null);
      }
    }
    return bo = t, null;
  }
  function cv(t) {
    switch (t) {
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
        switch (Ob()) {
          case Qh:
            return 2;
          case Ph:
            return 8;
          case Wl:
          case Db:
            return 32;
          case Jh:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var $f = !1, Ca = null, za = null, Oa = null, bl = /* @__PURE__ */ new Map(), wl = /* @__PURE__ */ new Map(), Da = [], wS = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function uv(t, e) {
    switch (t) {
      case "focusin":
      case "focusout":
        Ca = null;
        break;
      case "dragenter":
      case "dragleave":
        za = null;
        break;
      case "mouseover":
      case "mouseout":
        Oa = null;
        break;
      case "pointerover":
      case "pointerout":
        bl.delete(e.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        wl.delete(e.pointerId);
    }
  }
  function Sl(t, e, n, s, o, c) {
    return t === null || t.nativeEvent !== c ? (t = {
      blockedOn: e,
      domEventName: n,
      eventSystemFlags: s,
      nativeEvent: c,
      targetContainers: [o]
    }, e !== null && (e = Ti(e), e !== null && rv(e)), t) : (t.eventSystemFlags |= s, e = t.targetContainers, o !== null && e.indexOf(o) === -1 && e.push(o), t);
  }
  function SS(t, e, n, s, o) {
    switch (e) {
      case "focusin":
        return Ca = Sl(
          Ca,
          t,
          e,
          n,
          s,
          o
        ), !0;
      case "dragenter":
        return za = Sl(
          za,
          t,
          e,
          n,
          s,
          o
        ), !0;
      case "mouseover":
        return Oa = Sl(
          Oa,
          t,
          e,
          n,
          s,
          o
        ), !0;
      case "pointerover":
        var c = o.pointerId;
        return bl.set(
          c,
          Sl(
            bl.get(c) || null,
            t,
            e,
            n,
            s,
            o
          )
        ), !0;
      case "gotpointercapture":
        return c = o.pointerId, wl.set(
          c,
          Sl(
            wl.get(c) || null,
            t,
            e,
            n,
            s,
            o
          )
        ), !0;
    }
    return !1;
  }
  function fv(t) {
    var e = Xa(t.target);
    if (e !== null) {
      var n = d(e);
      if (n !== null) {
        if (e = n.tag, e === 13) {
          if (e = h(n), e !== null) {
            t.blockedOn = e, am(t.priority, function() {
              ov(n);
            });
            return;
          }
        } else if (e === 31) {
          if (e = m(n), e !== null) {
            t.blockedOn = e, am(t.priority, function() {
              ov(n);
            });
            return;
          }
        } else if (e === 3 && n.stateNode.current.memoizedState.isDehydrated) {
          t.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
          return;
        }
      }
    }
    t.blockedOn = null;
  }
  function wo(t) {
    if (t.blockedOn !== null) return !1;
    for (var e = t.targetContainers; 0 < e.length; ) {
      var n = Gf(t.nativeEvent);
      if (n === null) {
        n = t.nativeEvent;
        var s = new n.constructor(
          n.type,
          n
        );
        kc = s, n.target.dispatchEvent(s), kc = null;
      } else
        return e = Ti(n), e !== null && rv(e), t.blockedOn = n, !1;
      e.shift();
    }
    return !0;
  }
  function dv(t, e, n) {
    wo(t) && n.delete(e);
  }
  function TS() {
    $f = !1, Ca !== null && wo(Ca) && (Ca = null), za !== null && wo(za) && (za = null), Oa !== null && wo(Oa) && (Oa = null), bl.forEach(dv), wl.forEach(dv);
  }
  function So(t, e) {
    t.blockedOn === e && (t.blockedOn = null, $f || ($f = !0, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      TS
    )));
  }
  var To = null;
  function hv(t) {
    To !== t && (To = t, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      function() {
        To === t && (To = null);
        for (var e = 0; e < t.length; e += 3) {
          var n = t[e], s = t[e + 1], o = t[e + 2];
          if (typeof s != "function") {
            if (Xf(s || n) === null)
              continue;
            break;
          }
          var c = Ti(n);
          c !== null && (t.splice(e, 3), e -= 3, Nu(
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
  function us(t) {
    function e(S) {
      return So(S, t);
    }
    Ca !== null && So(Ca, t), za !== null && So(za, t), Oa !== null && So(Oa, t), bl.forEach(e), wl.forEach(e);
    for (var n = 0; n < Da.length; n++) {
      var s = Da[n];
      s.blockedOn === t && (s.blockedOn = null);
    }
    for (; 0 < Da.length && (n = Da[0], n.blockedOn === null); )
      fv(n), n.blockedOn === null && Da.shift();
    if (n = (t.ownerDocument || t).$$reactFormReplay, n != null)
      for (s = 0; s < n.length; s += 3) {
        var o = n[s], c = n[s + 1], p = o[ke] || null;
        if (typeof c == "function")
          p || hv(n);
        else if (p) {
          var b = null;
          if (c && c.hasAttribute("formAction")) {
            if (o = c, p = c[ke] || null)
              b = p.formAction;
            else if (Xf(o) !== null) continue;
          } else b = p.action;
          typeof b == "function" ? n[s + 1] = b : (n.splice(s, 3), s -= 3), hv(n);
        }
      }
  }
  function mv() {
    function t(c) {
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
    function e() {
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
      return navigation.addEventListener("navigate", t), navigation.addEventListener("navigatesuccess", e), navigation.addEventListener("navigateerror", e), setTimeout(n, 100), function() {
        s = !0, navigation.removeEventListener("navigate", t), navigation.removeEventListener("navigatesuccess", e), navigation.removeEventListener("navigateerror", e), o !== null && (o(), o = null);
      };
    }
  }
  function Zf(t) {
    this._internalRoot = t;
  }
  jo.prototype.render = Zf.prototype.render = function(t) {
    var e = this._internalRoot;
    if (e === null) throw Error(r(409));
    var n = e.current, s = Ge();
    sv(n, s, t, e, null, null);
  }, jo.prototype.unmount = Zf.prototype.unmount = function() {
    var t = this._internalRoot;
    if (t !== null) {
      this._internalRoot = null;
      var e = t.containerInfo;
      sv(t.current, 2, null, t, null, null), ro(), e[Si] = null;
    }
  };
  function jo(t) {
    this._internalRoot = t;
  }
  jo.prototype.unstable_scheduleHydration = function(t) {
    if (t) {
      var e = nm();
      t = { blockedOn: null, target: t, priority: e };
      for (var n = 0; n < Da.length && e !== 0 && e < Da[n].priority; n++) ;
      Da.splice(n, 0, t), n === 0 && fv(t);
    }
  };
  var pv = i.version;
  if (pv !== "19.3.1")
    throw Error(
      r(
        527,
        pv,
        "19.3.1"
      )
    );
  ft.findDOMNode = function(t) {
    var e = t._reactInternals;
    if (e === void 0)
      throw typeof t.render == "function" ? Error(r(188)) : (t = Object.keys(t).join(","), Error(r(268, t)));
    return t = x(e), t = t !== null ? v(t) : null, t = t === null ? null : t.stateNode, t;
  };
  var jS = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: nt,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var No = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!No.isDisabled && No.supportsFiber)
      try {
        Ms = No.inject(
          jS
        ), Re = No;
      } catch {
      }
  }
  return jl.createRoot = function(t, e) {
    if (!f(t)) throw Error(r(299));
    var n = !1, s = "", o = i0, c = s0, p = l0;
    return e != null && (e.unstable_strictMode === !0 && (n = !0), e.identifierPrefix !== void 0 && (s = e.identifierPrefix), e.onUncaughtError !== void 0 && (o = e.onUncaughtError), e.onCaughtError !== void 0 && (c = e.onCaughtError), e.onRecoverableError !== void 0 && (p = e.onRecoverableError)), e = av(
      t,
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
      mv
    ), t[Si] = e.current, Sf(t), new Zf(e);
  }, jl.hydrateRoot = function(t, e, n) {
    if (!f(t)) throw Error(r(299));
    var s = !1, o = "", c = i0, p = s0, b = l0, S = null;
    return n != null && (n.unstable_strictMode === !0 && (s = !0), n.identifierPrefix !== void 0 && (o = n.identifierPrefix), n.onUncaughtError !== void 0 && (c = n.onUncaughtError), n.onCaughtError !== void 0 && (p = n.onCaughtError), n.onRecoverableError !== void 0 && (b = n.onRecoverableError), n.formState !== void 0 && (S = n.formState)), e = av(
      t,
      1,
      !0,
      e,
      n ?? null,
      s,
      o,
      S,
      c,
      p,
      b,
      mv
    ), e.context = iv(null), n = e.current, s = Ge(), s = bc(s), o = ya(s), o.callback = null, xa(n, o, s), n = s, e.current.lanes = n, zs(e, n), Vn(e), t[Si] = e.current, Sf(t), new jo(e);
  }, jl.version = "19.3.1", jl;
}
var Nv;
function DS() {
  if (Nv) return Pf.exports;
  Nv = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (i) {
        console.error(i);
      }
  }
  return a(), Pf.exports = OS(), Pf.exports;
}
var RS = DS();
const VS = '@import"https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,400;0,600;0,700;0,800;0,900&display=swap";@layer properties{@supports (((-webkit-hyphens:none)) and (not (margin-trim:block))) or ((-moz-orient:inline) and (not (color:rgb(from red r g b)))){*,:before,:after,::backdrop{--tw-rotate-x:initial;--tw-rotate-y:initial;--tw-rotate-z:initial;--tw-skew-x:initial;--tw-skew-y:initial;--tw-space-y-reverse:0;--tw-leading:initial;--tw-font-weight:initial;--tw-tracking:initial;--tw-ordinal:initial;--tw-slashed-zero:initial;--tw-numeric-figure:initial;--tw-numeric-spacing:initial;--tw-numeric-fraction:initial;--tw-shadow:0 0 #0000;--tw-shadow-color:initial;--tw-shadow-alpha:100%;--tw-inset-shadow:0 0 #0000;--tw-inset-shadow-color:initial;--tw-inset-shadow-alpha:100%;--tw-ring-color:initial;--tw-ring-shadow:0 0 #0000;--tw-inset-ring-color:initial;--tw-inset-ring-shadow:0 0 #0000;--tw-ring-inset:initial;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-offset-shadow:0 0 #0000;--tw-blur:initial;--tw-brightness:initial;--tw-contrast:initial;--tw-grayscale:initial;--tw-hue-rotate:initial;--tw-invert:initial;--tw-opacity:initial;--tw-saturate:initial;--tw-sepia:initial;--tw-drop-shadow:initial;--tw-drop-shadow-color:initial;--tw-drop-shadow-alpha:100%;--tw-drop-shadow-size:initial;--tw-backdrop-blur:initial;--tw-backdrop-brightness:initial;--tw-backdrop-contrast:initial;--tw-backdrop-grayscale:initial;--tw-backdrop-hue-rotate:initial;--tw-backdrop-invert:initial;--tw-backdrop-opacity:initial;--tw-backdrop-saturate:initial;--tw-backdrop-sepia:initial;--tw-duration:initial;--tw-ease:initial}}}@layer theme{:root,:host{--font-mono:ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;--spacing:.25rem;--container-md:28rem;--container-2xl:42rem;--container-3xl:48rem;--font-weight-semibold:600;--font-weight-bold:700;--font-weight-extrabold:800;--tracking-wider:.05em;--leading-tight:1.25;--leading-snug:1.375;--leading-relaxed:1.625;--ease-in:cubic-bezier(.4, 0, 1, 1);--ease-out:cubic-bezier(0, 0, .2, 1);--ease-in-out:cubic-bezier(.4, 0, .2, 1);--blur-xl:24px;--default-transition-duration:.15s;--default-transition-timing-function:cubic-bezier(.4, 0, .2, 1);--radius-bento:26px;--radius-bento-lg:28px;--radius-tile:18px;--radius-track:999px;--shadow-inset:var(--shadow-inset);--shadow-inset-sm:var(--shadow-inset-sm);--shadow-press:var(--shadow-press)}}@layer base{.wp-app,.wp-app *,.wp-app :before,.wp-app :after{box-sizing:border-box;border-style:solid;border-width:0;border-color:var(--hairline)}.wp-app{-webkit-font-smoothing:antialiased;margin:0;line-height:1.45}.wp-root{background:radial-gradient(1200px 700px at 12% -8%,var(--bg-grad-a),transparent 60%),radial-gradient(1100px 800px at 92% 4%,var(--bg-grad-b),transparent 55%),var(--bg);min-height:100%;color:var(--ink);font-family:var(--font-display);border-radius:var(--radius-bento-lg);transition:background .42s var(--ease-out-soft),color .32s var(--ease-out-soft);font-weight:600;display:block}.wp-root h1,.wp-root h2,.wp-root h3,.wp-root h4{font-size:inherit;letter-spacing:-.022em;font-weight:800}.wp-root .num,.wp-root .tnum{font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1,"lnum" 1}.wp-root button,.wp-root input,.wp-root select,.wp-root textarea{font:inherit;color:inherit;background:0 0}.wp-root button{cursor:pointer}.wp-root :focus-visible{outline:2px solid var(--c-live)}@supports (color:color-mix(in lab,red,red)){.wp-root :focus-visible{outline:2px solid color-mix(in oklab,var(--c-live) 70%,transparent)}}.wp-root :focus-visible{outline-offset:2px}.wp-root ::selection{background:var(--c-live)}@supports (color:color-mix(in lab,red,red)){.wp-root ::selection{background:color-mix(in oklab,var(--c-live) 38%,transparent)}}.wp-root ::-webkit-scrollbar{width:10px;height:10px}.wp-root ::-webkit-scrollbar-track{background:0 0}.wp-root ::-webkit-scrollbar-thumb{background:var(--surface-hi);border-radius:999px}}@layer components{.neu{background:var(--surface);-webkit-backdrop-filter:blur(14px)saturate(1.12);border:1px solid var(--hairline);border-top-color:var(--hairline-strong);border-radius:var(--radius-bento);box-shadow:var(--shadow-raised);transition:box-shadow .36s var(--ease-out-soft),border-color .36s var(--ease-out-soft),background .36s var(--ease-out-soft)}.neu-tile{background:var(--surface-hi);border:1px solid var(--hairline);border-radius:var(--radius-tile);box-shadow:var(--shadow-raised-sm);transition:box-shadow .24s var(--ease-out-soft),border-color .24s var(--ease-out-soft)}.neu-inset{background:var(--well);border:1px solid var(--hairline);border-radius:var(--radius-tile);box-shadow:var(--shadow-inset)}.neu-track{background:var(--track);border:1px solid var(--hairline);border-radius:var(--radius-track);overflow:hidden}.neu-press{background:var(--surface-lo);border:1px solid var(--hairline);border-radius:var(--radius-track)}.neu-btn{background:var(--surface-hi);border:1px solid var(--hairline);border-radius:var(--radius-track);box-shadow:var(--shadow-press);transition:box-shadow .18s var(--ease-out-soft),transform .18s var(--ease-out-soft),border-color .18s var(--ease-out-soft),color .18s linear;font-weight:700}.neu-btn:hover:not(:disabled){border-color:var(--hairline-strong);box-shadow:var(--shadow-raised-sm);transform:translateY(-1px)}.neu-btn:active:not(:disabled){box-shadow:var(--shadow-inset-sm);transform:translateY(0)}.neu-btn:disabled{opacity:.45;cursor:not-allowed}.neu-field{background:var(--well);border:1px solid var(--hairline);border-radius:var(--radius-tile);box-shadow:var(--shadow-inset-sm);color:var(--ink);width:100%;transition:border-color .18s var(--ease-out-soft),box-shadow .18s var(--ease-out-soft);padding:.6rem .85rem;font-weight:700}.neu-field:focus{border-color:var(--c-live);outline:none}@supports (color:color-mix(in lab,red,red)){.neu-field:focus{border-color:color-mix(in oklab,var(--c-live) 60%,var(--hairline))}}.neu-field:focus{box-shadow:var(--shadow-inset-sm),0 0 0 2px var(--c-live)}@supports (color:color-mix(in lab,red,red)){.neu-field:focus{box-shadow:var(--shadow-inset-sm),0 0 0 2px color-mix(in oklab,var(--c-live) 30%,transparent)}}.neu-field::placeholder{color:var(--ink-3);font-weight:600}.card-title{font-family:var(--font-display);letter-spacing:-.012em;color:var(--ink);font-variant-numeric:tabular-nums;font-size:.94rem;font-weight:800;line-height:1.15}.kicker{letter-spacing:-.005em;color:var(--ink-3);font-variant-numeric:tabular-nums;font-size:.72rem;font-weight:700;line-height:1.4}.label{letter-spacing:.11em;text-transform:uppercase;color:var(--ink-3);font-size:.62rem;font-weight:700}.kpi{letter-spacing:-.028em;font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1,"lnum" 1;font-weight:800;line-height:1.05}.wp-bento-wrap{container-query-type:inline;container-type:inline}.wp-bento{grid-template-columns:1fr;align-items:start;gap:1.5rem;display:grid}.wp-card{container-query-type:inline;container-type:inline}.wp-col{grid-template-columns:1fr;align-items:start;gap:1rem;display:grid}@container (min-width:520px){.wp-col--2{grid-template-columns:repeat(2,1fr)}.wp-col .wp-span-2{grid-column:span 2}}@container (min-width:640px){.wp-col--3{grid-template-columns:repeat(3,1fr)}}@container (min-width:760px){.wp-col--4{grid-template-columns:repeat(4,1fr)}}@container (min-width:900px){.wp-col--3wide{grid-template-columns:repeat(3,1fr)}}@container (min-width:520px){.wp-col--2to3{grid-template-columns:repeat(2,1fr)}}@container (min-width:900px){.wp-col--2to3{grid-template-columns:repeat(3,1fr)}}@container (min-width:520px){.wp-col--2to4{grid-template-columns:repeat(2,1fr)}}@container (min-width:760px){.wp-col--2to4{grid-template-columns:repeat(4,1fr)}}@container (max-width:520px){.wp-hide-narrow{display:none}.wp-card{--wp-kpi-size:1.1rem;--wp-gauge-size:96px}}@supports (container-type:inline){@container (min-width:768px){.wp-bento{grid-template-columns:repeat(2,1fr);gap:1.75rem}.wp-span-12{grid-column:span 2}}@container (min-width:1024px){.wp-bento{grid-template-columns:repeat(12,1fr);gap:2rem}}@container (min-width:1280px){.wp-bento{gap:2.25rem}}@container (min-width:1024px){.wp-span-4{grid-column:span 4}.wp-span-5{grid-column:span 5}.wp-span-6{grid-column:span 6}.wp-span-7{grid-column:span 7}.wp-span-8{grid-column:span 8}.wp-span-12{grid-column:span 12}}}@supports not (container-type:inline){@media(min-width:768px){.wp-bento{grid-template-columns:repeat(2,1fr);gap:1.75rem}.wp-span-12{grid-column:span 2}.wp-col--2{grid-template-columns:repeat(2,1fr)}.wp-col .wp-span-2{grid-column:span 2}}@media(min-width:1024px){.wp-bento{grid-template-columns:repeat(12,1fr);gap:2rem}.wp-span-4{grid-column:span 4}.wp-span-5{grid-column:span 5}.wp-span-6{grid-column:span 6}.wp-span-7{grid-column:span 7}.wp-span-8{grid-column:span 8}.wp-span-12{grid-column:span 12}}@media(min-width:1280px){.wp-bento{gap:2.25rem}.wp-col--3{grid-template-columns:repeat(3,1fr)}}@media(min-width:1500px){.wp-col--4{grid-template-columns:repeat(4,1fr)}}@media(min-width:1200px){.wp-col--3wide{grid-template-columns:repeat(3,1fr)}}@media(min-width:1024px){.wp-col--2to3{grid-template-columns:repeat(3,1fr)}}@media(min-width:1500px){.wp-col--2to4{grid-template-columns:repeat(4,1fr)}}@media(max-width:767px){.wp-hide-narrow{display:none}.wp-card{--wp-kpi-size:1.1rem;--wp-gauge-size:96px}}}.wp-rule{border-top:1px solid var(--hairline)}@keyframes wp-rise{0%{opacity:0;transform:translateY(28px)scale(.972)}to{opacity:1;transform:translate(0)scale(1)}}@supports (animation-timeline:view()){.wp-rise--scroll,.scroll-rise--scroll{animation:wp-rise .68s var(--ease-out-soft) both;animation-timeline:view();animation-range:entry 0% cover var(--wp-rise-to,34%);animation-fill-mode:both}}.wp-rise--mount,.scroll-rise--mount{animation:wp-rise .68s var(--ease-out-soft) forwards;animation-delay:var(--wp-rise-delay,0s)}@supports (animation-timeline:view()){.wp-rise.is-settled,.scroll-rise.is-settled{opacity:1;animation:none;transform:translate(0)scale(1)}}.wp-tab-group{border-radius:var(--radius-track);background:var(--well);box-shadow:var(--shadow-inset-sm);gap:.25rem;padding:.35rem;display:flex}.wp-tab{border-radius:var(--radius-track);letter-spacing:-.01em;color:var(--ink-2);font-variant-numeric:tabular-nums;transition:background .22s var(--ease-out-soft),color .22s var(--ease-out-soft),box-shadow .22s var(--ease-out-soft);align-items:center;gap:.45rem;padding:.55rem 1.1rem;font-size:.78rem;font-weight:700;line-height:1.2;display:inline-flex}.wp-tab:hover{color:var(--ink);background:var(--surface-hi)}@supports (color:color-mix(in lab,red,red)){.wp-tab:hover{background:color-mix(in oklab,var(--surface-hi) 70%,transparent)}}.wp-tab.is-active{color:var(--ink);background:var(--surface-hi);box-shadow:var(--shadow-raised-sm);font-weight:800}.wp-tab-badge{letter-spacing:.06em;text-transform:uppercase;font-variant-numeric:tabular-nums;color:var(--ink-3);font-size:.62rem;font-weight:700}.wp-tab-badge.is-warn{color:var(--c-warn)}.wp-tab-badge.is-crit{color:var(--c-crit)}@keyframes wp-spin{to{transform:rotate(360deg)}}.spin-slow{animation:3.5s linear infinite wp-spin}@keyframes wp-pulse{0%,to{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}}.live-dot{animation:1.6s ease-in-out infinite wp-pulse}@keyframes wp-sweep{0%{transform:translate(-110%)}to{transform:translate(320%)}}.sweep:after{content:"";background:linear-gradient(90deg,transparent,var(--c-live),transparent);position:absolute;inset:0}@supports (color:color-mix(in lab,red,red)){.sweep:after{background:linear-gradient(90deg,transparent,color-mix(in oklab,var(--c-live) 12%,transparent),transparent)}}.sweep:after{pointer-events:none;animation:2.6s ease-in-out infinite wp-sweep}@media(prefers-reduced-motion:reduce){.wp-root,.wp-root *,.wp-root :before,.wp-root :after{transition-duration:.001ms!important;animation-duration:.001ms!important;animation-iteration-count:1!important}}}@layer utilities{.\\@container{container-type:inline-size}.visible{visibility:visible}.absolute{position:absolute}.fixed{position:fixed}.relative{position:relative}.static{position:static}.sticky{position:sticky}.inset-0{inset:0}.inset-\\[10\\%\\]{inset:10%}.top-0{top:0}.right-0{right:0}.left-0{left:0}.z-40{z-index:40}.z-50{z-index:50}.col-span-2{grid-column:span 2/span 2}.col-span-12{grid-column:span 12/span 12}.container{width:100%}@media(min-width:40rem){.container{max-width:40rem}}@media(min-width:48rem){.container{max-width:48rem}}@media(min-width:64rem){.container{max-width:64rem}}@media(min-width:80rem){.container{max-width:80rem}}@media(min-width:96rem){.container{max-width:96rem}}.mx-5{margin-inline:calc(var(--spacing) * 5)}.mx-auto{margin-inline:auto}.mt-0{margin-top:0}.mt-0\\.5{margin-top:calc(var(--spacing) * .5)}.mt-1{margin-top:var(--spacing)}.mt-1\\.5{margin-top:calc(var(--spacing) * 1.5)}.mt-2{margin-top:calc(var(--spacing) * 2)}.mt-2\\.5{margin-top:calc(var(--spacing) * 2.5)}.mt-3{margin-top:calc(var(--spacing) * 3)}.mt-4{margin-top:calc(var(--spacing) * 4)}.mt-5{margin-top:calc(var(--spacing) * 5)}.mt-6{margin-top:calc(var(--spacing) * 6)}.mt-7{margin-top:calc(var(--spacing) * 7)}.mt-10{margin-top:calc(var(--spacing) * 10)}.mr-1{margin-right:var(--spacing)}.mb-1{margin-bottom:var(--spacing)}.mb-1\\.5{margin-bottom:calc(var(--spacing) * 1.5)}.mb-2{margin-bottom:calc(var(--spacing) * 2)}.mb-3{margin-bottom:calc(var(--spacing) * 3)}.mb-4{margin-bottom:calc(var(--spacing) * 4)}.mb-5{margin-bottom:calc(var(--spacing) * 5)}.mb-6{margin-bottom:calc(var(--spacing) * 6)}.ml-0{margin-left:0}.ml-0\\.5{margin-left:calc(var(--spacing) * .5)}.ml-1{margin-left:var(--spacing)}.ml-2{margin-left:calc(var(--spacing) * 2)}.ml-3{margin-left:calc(var(--spacing) * 3)}.ml-auto{margin-left:auto}.block{display:block}.contents{display:contents}.flex{display:flex}.grid{display:grid}.hidden{display:none}.inline{display:inline}.inline-block{display:inline-block}.inline-flex{display:inline-flex}.table{display:table}.h-1{height:var(--spacing)}.h-1\\.5{height:calc(var(--spacing) * 1.5)}.h-2{height:calc(var(--spacing) * 2)}.h-4{height:calc(var(--spacing) * 4)}.h-6{height:calc(var(--spacing) * 6)}.h-8{height:calc(var(--spacing) * 8)}.h-9{height:calc(var(--spacing) * 9)}.h-10{height:calc(var(--spacing) * 10)}.h-11{height:calc(var(--spacing) * 11)}.h-\\[26px\\]{height:26px}.h-full{height:100%}.min-h-full{min-height:100%}.w-1{width:var(--spacing)}.w-1\\.5{width:calc(var(--spacing) * 1.5)}.w-2{width:calc(var(--spacing) * 2)}.w-4{width:calc(var(--spacing) * 4)}.w-8{width:calc(var(--spacing) * 8)}.w-9{width:calc(var(--spacing) * 9)}.w-10{width:calc(var(--spacing) * 10)}.w-11{width:calc(var(--spacing) * 11)}.w-14{width:calc(var(--spacing) * 14)}.w-16{width:calc(var(--spacing) * 16)}.w-20{width:calc(var(--spacing) * 20)}.w-24{width:calc(var(--spacing) * 24)}.w-\\[92px\\]{width:92px}.w-\\[320px\\]{width:320px}.w-full{width:100%}.max-w-2xl{max-width:var(--container-2xl)}.max-w-3xl{max-width:var(--container-3xl)}.max-w-\\[640px\\]{max-width:640px}.max-w-\\[1500px\\]{max-width:1500px}.max-w-md{max-width:var(--container-md)}.min-w-0{min-width:0}.min-w-\\[16rem\\]{min-width:16rem}.min-w-\\[224px\\]{min-width:224px}.flex-1{flex:1}.shrink-0{flex-shrink:0}.origin-left{transform-origin:0}.rotate-180{rotate:180deg}.transform{transform:var(--tw-rotate-x, ) var(--tw-rotate-y, ) var(--tw-rotate-z, ) var(--tw-skew-x, ) var(--tw-skew-y, )}.cursor-pointer{cursor:pointer}.resize{resize:both}.grid-cols-1{grid-template-columns:repeat(1,minmax(0,1fr))}.grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.grid-cols-12{grid-template-columns:repeat(12,minmax(0,1fr))}.grid-cols-\\[auto_minmax\\(0\\,1fr\\)\\]{grid-template-columns:auto minmax(0,1fr)}.grid-cols-\\[minmax\\(0\\,1fr\\)_auto\\]{grid-template-columns:minmax(0,1fr) auto}.flex-col{flex-direction:column}.flex-wrap{flex-wrap:wrap}.items-baseline{align-items:baseline}.items-center{align-items:center}.items-end{align-items:flex-end}.items-start{align-items:flex-start}.justify-between{justify-content:space-between}.justify-center{justify-content:center}.gap-1{gap:var(--spacing)}.gap-1\\.5{gap:calc(var(--spacing) * 1.5)}.gap-2{gap:calc(var(--spacing) * 2)}.gap-2\\.5{gap:calc(var(--spacing) * 2.5)}.gap-3{gap:calc(var(--spacing) * 3)}.gap-4{gap:calc(var(--spacing) * 4)}.gap-5{gap:calc(var(--spacing) * 5)}:where(.space-y-1>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(var(--spacing) * var(--tw-space-y-reverse));margin-block-end:calc(var(--spacing) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-1\\.5>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 1.5) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 1.5) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-2>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 2) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 2) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-2\\.5>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 2.5) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 2.5) * calc(1 - var(--tw-space-y-reverse)))}:where(.space-y-3>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 3) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 3) * calc(1 - var(--tw-space-y-reverse)))}.truncate{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.overflow-auto{overflow:auto}.overflow-hidden{overflow:hidden}.overflow-x-auto{overflow-x:auto}.overflow-y-auto{overflow-y:auto}.rounded-\\[10px\\]{border-radius:10px}.rounded-\\[13px\\]{border-radius:13px}.rounded-\\[14px\\]{border-radius:14px}.rounded-\\[16px\\]{border-radius:16px}.rounded-\\[18px\\]{border-radius:18px}.rounded-full{border-radius:2147483647px}.rounded-tile{border-radius:var(--radius-tile)}.bg-transparent{background-color:#0000}.p-0{padding:0}.p-2{padding:calc(var(--spacing) * 2)}.p-2\\.5{padding:calc(var(--spacing) * 2.5)}.p-3{padding:calc(var(--spacing) * 3)}.p-3\\.5{padding:calc(var(--spacing) * 3.5)}.p-4{padding:calc(var(--spacing) * 4)}.p-5{padding:calc(var(--spacing) * 5)}.p-6{padding:calc(var(--spacing) * 6)}.px-2{padding-inline:calc(var(--spacing) * 2)}.px-2\\.5{padding-inline:calc(var(--spacing) * 2.5)}.px-3{padding-inline:calc(var(--spacing) * 3)}.px-4{padding-inline:calc(var(--spacing) * 4)}.px-5{padding-inline:calc(var(--spacing) * 5)}.py-0{padding-block:0}.py-0\\.5{padding-block:calc(var(--spacing) * .5)}.py-1{padding-block:var(--spacing)}.py-1\\.5{padding-block:calc(var(--spacing) * 1.5)}.py-2{padding-block:calc(var(--spacing) * 2)}.py-2\\.5{padding-block:calc(var(--spacing) * 2.5)}.py-3{padding-block:calc(var(--spacing) * 3)}.py-4{padding-block:calc(var(--spacing) * 4)}.py-8{padding-block:calc(var(--spacing) * 8)}.pt-2{padding-top:calc(var(--spacing) * 2)}.pt-4{padding-top:calc(var(--spacing) * 4)}.pr-1{padding-right:var(--spacing)}.pb-4{padding-bottom:calc(var(--spacing) * 4)}.pb-6{padding-bottom:calc(var(--spacing) * 6)}.pb-8{padding-bottom:calc(var(--spacing) * 8)}.pb-24{padding-bottom:calc(var(--spacing) * 24)}.pl-1{padding-left:var(--spacing)}.text-center{text-align:center}.text-left{text-align:left}.text-right{text-align:right}.font-mono{font-family:var(--font-mono)}.text-\\[0\\.6rem\\]{font-size:.6rem}.text-\\[0\\.7rem\\]{font-size:.7rem}.text-\\[0\\.8rem\\]{font-size:.8rem}.text-\\[0\\.9rem\\]{font-size:.9rem}.text-\\[0\\.55rem\\]{font-size:.55rem}.text-\\[0\\.58rem\\]{font-size:.58rem}.text-\\[0\\.62rem\\]{font-size:.62rem}.text-\\[0\\.64rem\\]{font-size:.64rem}.text-\\[0\\.65rem\\]{font-size:.65rem}.text-\\[0\\.66rem\\]{font-size:.66rem}.text-\\[0\\.68rem\\]{font-size:.68rem}.text-\\[0\\.72rem\\]{font-size:.72rem}.text-\\[0\\.74rem\\]{font-size:.74rem}.text-\\[0\\.75rem\\]{font-size:.75rem}.text-\\[0\\.76rem\\]{font-size:.76rem}.text-\\[0\\.78rem\\]{font-size:.78rem}.text-\\[0\\.82rem\\]{font-size:.82rem}.text-\\[0\\.84rem\\]{font-size:.84rem}.text-\\[0\\.85rem\\]{font-size:.85rem}.text-\\[0\\.86rem\\]{font-size:.86rem}.text-\\[0\\.95rem\\]{font-size:.95rem}.text-\\[1\\.3rem\\]{font-size:1.3rem}.text-\\[1\\.4rem\\]{font-size:1.4rem}.text-\\[1\\.05rem\\]{font-size:1.05rem}.text-\\[1\\.15rem\\]{font-size:1.15rem}.text-\\[1\\.25rem\\]{font-size:1.25rem}.text-\\[1\\.55rem\\]{font-size:1.55rem}.text-\\[1rem\\]{font-size:1rem}.text-\\[2\\.15rem\\]{font-size:2.15rem}.leading-none{--tw-leading:1;line-height:1}.leading-relaxed{--tw-leading:var(--leading-relaxed);line-height:var(--leading-relaxed)}.leading-snug{--tw-leading:var(--leading-snug);line-height:var(--leading-snug)}.leading-tight{--tw-leading:var(--leading-tight);line-height:var(--leading-tight)}.font-bold{--tw-font-weight:var(--font-weight-bold);font-weight:var(--font-weight-bold)}.font-extrabold{--tw-font-weight:var(--font-weight-extrabold);font-weight:var(--font-weight-extrabold)}.font-semibold{--tw-font-weight:var(--font-weight-semibold);font-weight:var(--font-weight-semibold)}.tracking-\\[0\\.11em\\]{--tw-tracking:.11em;letter-spacing:.11em}.tracking-\\[0\\.14em\\]{--tw-tracking:.14em;letter-spacing:.14em}.tracking-wider{--tw-tracking:var(--tracking-wider);letter-spacing:var(--tracking-wider)}.break-words{overflow-wrap:break-word}.break-all{word-break:break-all}.whitespace-nowrap{white-space:nowrap}.whitespace-pre-wrap{white-space:pre-wrap}.lowercase{text-transform:lowercase}.normal-case{text-transform:none}.uppercase{text-transform:uppercase}.ordinal{--tw-ordinal:ordinal;font-variant-numeric:var(--tw-ordinal, ) var(--tw-slashed-zero, ) var(--tw-numeric-figure, ) var(--tw-numeric-spacing, ) var(--tw-numeric-fraction, )}.tabular-nums{--tw-numeric-spacing:tabular-nums;font-variant-numeric:var(--tw-ordinal, ) var(--tw-slashed-zero, ) var(--tw-numeric-figure, ) var(--tw-numeric-spacing, ) var(--tw-numeric-fraction, )}.line-through{text-decoration-line:line-through}.underline{text-decoration-line:underline}.accent-\\[var\\(--c-live\\)\\]{accent-color:var(--c-live)}.opacity-50{opacity:.5}.opacity-70{opacity:.7}.ring,.ring-1{--tw-ring-shadow:var(--tw-ring-inset, ) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.blur{--tw-blur:blur(8px);filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.drop-shadow{--tw-drop-shadow-size:drop-shadow(0 1px 2px var(--tw-drop-shadow-color,#0000001a)) drop-shadow(0 1px 1px var(--tw-drop-shadow-color,#0000000f));--tw-drop-shadow:drop-shadow(0 1px 2px #0000001a) drop-shadow(0 1px 1px #0000000f);filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.filter{filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.backdrop-blur-xl{--tw-backdrop-blur:blur(var(--blur-xl));-webkit-backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, );backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )}.transition{transition-property:color,background-color,border-color,outline-color,text-decoration-color,fill,stroke,--tw-gradient-from,--tw-gradient-via,--tw-gradient-to,opacity,box-shadow,transform,translate,scale,rotate,filter,-webkit-backdrop-filter,backdrop-filter,display,content-visibility,overlay,pointer-events;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-\\[height\\]{transition-property:height;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-all{transition-property:all;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-shadow{transition-property:box-shadow;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-transform{transition-property:transform,translate,scale,rotate;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.duration-300{--tw-duration:.3s;transition-duration:.3s}.duration-500{--tw-duration:.5s;transition-duration:.5s}.ease-in{--tw-ease:var(--ease-in);transition-timing-function:var(--ease-in)}.ease-in-out{--tw-ease:var(--ease-in-out);transition-timing-function:var(--ease-in-out)}.ease-out{--tw-ease:var(--ease-out);transition-timing-function:var(--ease-out)}.outline-none{--tw-outline-style:none;outline-style:none}.select-none{-webkit-user-select:none;user-select:none}@media(hover:hover){.hover\\:opacity-100:hover{opacity:1}}@media(min-width:40rem){.sm\\:col-span-2{grid-column:span 2/span 2}.sm\\:block{display:block}.sm\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.sm\\:p-8{padding:calc(var(--spacing) * 8)}.sm\\:px-8{padding-inline:calc(var(--spacing) * 8)}.sm\\:text-\\[2\\.7rem\\]{font-size:2.7rem}}}.wp-root{--font-display:"Nunito", ui-rounded, "Segoe UI", "Helvetica Neue", sans-serif;--font-mono:ui-monospace, "SF Mono", "Menlo", "Cascadia Code", monospace;--radius-bento:22px;--radius-bento-lg:26px;--radius-tile:14px;--radius-track:999px;--ease-out-soft:cubic-bezier(.22, 1, .36, 1);--c-live:#22d3ee;--c-ok:#34d399;--c-warn:#fbbf24;--c-crit:#fb7185;--c-idle:#94a3b8}.wp-root[data-theme=dark]{color-scheme:dark;--bg:#0d0f12;--bg-grad-a:#121418;--bg-grad-b:#0a0c0f;--surface:#ffffff0d;--surface-hi:#ffffff14;--surface-lo:#ffffff05;--well:#00000047;--track:#ffffff14;--ink:#f5f6f8;--ink-2:#b6b9c2;--ink-3:#828a96;--hairline:#ffffff1a;--hairline-strong:#ffffff2e;--shadow-raised:0 24px 48px -18px #0000006b, 0 1px 1px 0 #ffffff05;--shadow-raised-sm:0 12px 26px -12px #0000005c, 0 1px 1px 0 #ffffff05;--shadow-inset:inset 0 1px 1px 0 #0000004d, inset 0 0 0 1px #ffffff0f;--shadow-inset-sm:inset 0 1px 1px 0 #00000040;--shadow-press:0 0 0 1px #ffffff14, 0 6px 16px -8px #00000057}.wp-root[data-theme=light]{color-scheme:light;--bg:#f4f5f7;--bg-grad-a:#f7f8fa;--bg-grad-b:#eef0f3;--surface:#ffffffc7;--surface-hi:#ffffffeb;--surface-lo:#ffffff94;--well:#0000000d;--track:#0000000f;--ink:#111214;--ink-2:#4a4d54;--ink-3:#7a7e86;--hairline:#12161d14;--hairline-strong:#12161d29;--shadow-raised:0 20px 40px -16px #00000029, 0 1px 1px 0 #0000000a;--shadow-raised-sm:0 10px 22px -10px #0000001f, 0 1px 1px 0 #00000008;--shadow-inset:inset 0 1px 1px 0 #0000000f, inset 0 0 0 1px #0000000f;--shadow-inset-sm:inset 0 1px 1px 0 #0000000d;--shadow-press:0 0 0 1px #00000014, 0 6px 14px -8px #0000001f}.ink-live{color:var(--c-live)}.ink-ok{color:var(--c-ok)}.ink-warn{color:var(--c-warn)}.ink-crit{color:var(--c-crit)}.ink-idle{color:var(--c-idle)}.ink-1{color:var(--ink)}.ink-2{color:var(--ink-2)}.ink-3{color:var(--ink-3)}.wp-pill{border-radius:var(--radius-track);border:1px solid var(--hairline);letter-spacing:.09em;text-transform:uppercase;font-variant-numeric:tabular-nums;align-items:center;gap:.45rem;padding:.32rem .72rem;font-size:.62rem;font-weight:700;line-height:1.2;display:inline-flex}.wp-header{z-index:40;border-bottom:1px solid var(--hairline);transition:background .3s var(--ease-out-soft),border-color .3s var(--ease-out-soft);position:sticky;top:0}.wp-header.is-scrolled{background:var(--bg)}@supports (color:color-mix(in lab,red,red)){.wp-header.is-scrolled{background:color-mix(in oklab,var(--bg) 88%,transparent)}}.wp-header.is-scrolled{-webkit-backdrop-filter:blur(18px)saturate(1.15)}.wp-wordmark{letter-spacing:-.018em;color:var(--ink);font-size:1.05rem;font-weight:800;line-height:1.1}.wp-hero-title{letter-spacing:-.032em;color:var(--ink);font-variant-numeric:tabular-nums;font-weight:800;line-height:1.06}.wp-stream-rail{font-variant-numeric:tabular-nums;align-items:center;gap:.5rem;display:inline-flex}.wp-window-chip{font-variant-numeric:tabular-nums}.wp-window-chip.is-active{border-color:var(--c-live)}@supports (color:color-mix(in lab,red,red)){.wp-window-chip.is-active{border-color:color-mix(in oklab,var(--c-live) 55%,var(--hairline))}}.wp-window-chip.is-active{box-shadow:var(--shadow-inset-sm)}.wp-fleet-tile{border-radius:var(--radius-bento);transition:box-shadow .24s var(--ease-out-soft),border-color .24s var(--ease-out-soft),transform .24s var(--ease-out-soft)}.wp-fleet-tile:hover{border-color:var(--hairline-strong);transform:translateY(-1px)}.wp-fleet-tile.is-active{background:var(--well);box-shadow:var(--shadow-inset),inset 0 0 0 1px var(--c-live)}@supports (color:color-mix(in lab,red,red)){.wp-fleet-tile.is-active{box-shadow:var(--shadow-inset),inset 0 0 0 1px color-mix(in oklab,var(--c-live) 35%,transparent)}}.wp-alert-tile{border-radius:var(--radius-tile);transition:border-color .24s var(--ease-out-soft),box-shadow .24s var(--ease-out-soft)}.wp-alert-tile:hover{border-color:var(--hairline-strong);box-shadow:var(--shadow-raised-sm)}.wp-service-row{border-radius:var(--radius-tile);transition:border-color .24s var(--ease-out-soft),box-shadow .24s var(--ease-out-soft)}.wp-service-row.is-pinned{border-color:var(--c-live)}@supports (color:color-mix(in lab,red,red)){.wp-service-row.is-pinned{border-color:color-mix(in oklab,var(--c-live) 45%,var(--hairline))}}.wp-service-row.is-pinned{box-shadow:var(--shadow-raised-sm),inset 0 0 0 1px var(--c-live)}@supports (color:color-mix(in lab,red,red)){.wp-service-row.is-pinned{box-shadow:var(--shadow-raised-sm),inset 0 0 0 1px color-mix(in oklab,var(--c-live) 20%,transparent)}}.wp-progress-rail{z-index:50;transform-origin:0;background:linear-gradient(90deg,var(--c-live),var(--c-ok));width:100%;height:2px;display:block;position:sticky;top:0}.wp-header-tabs{border-top:1px solid var(--hairline)}.wp-tab-scroll{scrollbar-width:thin;overflow:auto hidden}.wp-onboarding{border-radius:var(--radius-bento);border:1px solid var(--hairline);border-top-color:var(--hairline-strong);background:var(--surface);-webkit-backdrop-filter:blur(14px)saturate(1.12);box-shadow:var(--shadow-raised)}.wp-onboarding.is-unauthorized{border-color:var(--c-warn)}@supports (color:color-mix(in lab,red,red)){.wp-onboarding.is-unauthorized{border-color:color-mix(in oklab,var(--c-warn) 40%,var(--hairline))}}.wp-ribbon{border-bottom:1px solid var(--hairline);background:var(--surface);flex-wrap:wrap;align-items:center;gap:.5rem .75rem;padding:.65rem 1.25rem;display:flex}@supports (color:color-mix(in lab,red,red)){.wp-ribbon{background:color-mix(in oklab,var(--surface) 72%,transparent)}}.wp-ribbon{border-radius:var(--radius-bento-lg) var(--radius-bento-lg) 0 0}.wp-probe-error{color:var(--c-crit);font-size:.72rem;font-weight:700;line-height:1.5}.wp-empty-note{color:var(--ink-2);border-radius:var(--radius-tile);background:var(--track);box-shadow:var(--shadow-inset-sm);padding:.6rem .85rem;font-size:.74rem;font-weight:700;line-height:1.5}.wp-connect{flex-direction:column;gap:.9rem;width:100%;max-width:1060px;margin:0 auto;padding:1.5rem 1.25rem 3rem;display:flex}.wp-connect-head{border-radius:var(--radius-bento);background:var(--surface);align-items:center;gap:.85rem;padding:.9rem 1.1rem;display:flex}@supports (color:color-mix(in lab,red,red)){.wp-connect-head{background:color-mix(in oklab,var(--surface) 70%,transparent)}}.wp-connect-head{border:1px solid var(--hairline);box-shadow:var(--shadow-raised-sm)}.wp-connect-title{letter-spacing:-.025em;font-size:1.15rem;font-weight:800;line-height:1.1}.wp-theme-toggle{margin-left:auto}.wp-connect-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));align-items:start;gap:.9rem;display:grid}.wp-connect-card{padding:1.1rem 1.2rem 1.25rem}.wp-section-head{align-items:center;gap:.5rem;display:flex}.wp-section-step{letter-spacing:.06em;color:var(--ink-3);background:var(--track);box-shadow:var(--shadow-inset-sm);border-radius:999px;padding:.2rem .45rem;font-size:.66rem;font-weight:800}.wp-actions{flex-wrap:wrap;gap:.5rem;margin-top:1rem;display:flex}.wp-actions .neu-btn{flex:auto;justify-content:center;min-width:6.5rem}.wp-status-list{flex-direction:column;gap:.4rem;margin-top:.9rem;display:flex}.wp-status-row{grid-template-columns:5.5rem minmax(0,1fr);align-items:baseline;gap:.5rem;display:grid}.wp-status-row dd{margin:0}.wp-status-notes{flex-direction:column;gap:.4rem;margin-top:.75rem;display:flex}.wp-status-notes li{color:var(--ink-2);padding-left:.75rem;font-size:.72rem;font-weight:700;line-height:1.5;position:relative}.wp-status-notes li:before{content:"";background:var(--c-idle);border-radius:999px;width:.3rem;height:.3rem;position:absolute;top:.45rem;left:0}.wp-details{color:var(--ink-3);margin-top:.75rem;font-size:.7rem;font-weight:700}.wp-details summary,.wp-help-item summary{cursor:pointer;-webkit-user-select:none;user-select:none;align-items:center;gap:.35rem;list-style:none;display:inline-flex}.wp-details summary::-webkit-details-marker{display:none}.wp-help-item summary::-webkit-details-marker{display:none}.wp-details summary svg,.wp-help-item summary svg{transition:transform .18s var(--ease-out-soft)}.wp-details[open] summary svg,.wp-help-item[open] summary svg{transform:rotate(180deg)}.wp-scan-list{flex-direction:column;gap:.25rem;margin-top:.5rem;display:flex}.wp-scan-list li{color:var(--ink-3);background:var(--track);border-radius:10px;grid-template-columns:minmax(0,1fr) auto;gap:.5rem;padding:.3rem .5rem;font-size:.68rem;font-weight:700;display:grid}.wp-next-step{border-radius:var(--radius-tile);background:var(--track);flex-direction:column;gap:.3rem;margin-top:.9rem;padding:.7rem .85rem;display:flex}@supports (color:color-mix(in lab,red,red)){.wp-next-step{background:color-mix(in oklab,var(--track) 88%,var(--surface-lo))}}.wp-next-step{box-shadow:var(--shadow-inset-sm);color:var(--ink-2);font-size:.74rem;font-weight:700;line-height:1.5}.wp-connect-help{padding:1rem 1.15rem 1.15rem}.wp-help-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:.45rem;margin-top:.8rem;display:grid}.wp-help-item{border-radius:var(--radius-tile);background:var(--track);color:var(--ink-2);padding:.55rem .7rem;font-size:.74rem;font-weight:700}.wp-help-item.is-relevant{box-shadow:inset 0 0 0 1px var(--c-warn)}@supports (color:color-mix(in lab,red,red)){.wp-help-item.is-relevant{box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--c-warn) 55%,transparent)}}.wp-help-item.is-relevant summary{color:var(--c-warn)}.wp-help-item summary span:last-child{letter-spacing:-.01em}.wp-help-body{margin-top:.5rem;padding-left:1.15rem;line-height:1.55}.wp-help-body p{color:var(--ink-2)}.wp-help-body pre{color:var(--ink);white-space:pre-wrap;word-break:break-word;margin:0;font-family:ui-monospace,SF Mono,Menlo,monospace;font-size:.68rem;line-height:1.6}.wp-scan-candidates{flex-wrap:wrap;gap:.3rem;margin-top:.15rem;display:flex}.wp-scan-candidates li{background:var(--surface);border-radius:8px;padding:.15rem .4rem;font-family:ui-monospace,SF Mono,Menlo,monospace;font-size:.66rem}@supports (color:color-mix(in lab,red,red)){.wp-scan-candidates li{background:color-mix(in oklab,var(--surface) 70%,transparent)}}.wp-scan-candidates li{border:1px solid var(--hairline)}@media(max-width:720px){.wp-connect{padding:1rem .75rem 2rem}.wp-connect-head{flex-wrap:wrap}.wp-status-row{grid-template-columns:1fr;gap:.1rem}}@property --tw-rotate-x{syntax:"*";inherits:false}@property --tw-rotate-y{syntax:"*";inherits:false}@property --tw-rotate-z{syntax:"*";inherits:false}@property --tw-skew-x{syntax:"*";inherits:false}@property --tw-skew-y{syntax:"*";inherits:false}@property --tw-space-y-reverse{syntax:"*";inherits:false;initial-value:0}@property --tw-leading{syntax:"*";inherits:false}@property --tw-font-weight{syntax:"*";inherits:false}@property --tw-tracking{syntax:"*";inherits:false}@property --tw-ordinal{syntax:"*";inherits:false}@property --tw-slashed-zero{syntax:"*";inherits:false}@property --tw-numeric-figure{syntax:"*";inherits:false}@property --tw-numeric-spacing{syntax:"*";inherits:false}@property --tw-numeric-fraction{syntax:"*";inherits:false}@property --tw-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-shadow-color{syntax:"*";inherits:false}@property --tw-shadow-alpha{syntax:"<percentage>";inherits:false;initial-value:100%}@property --tw-inset-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-inset-shadow-color{syntax:"*";inherits:false}@property --tw-inset-shadow-alpha{syntax:"<percentage>";inherits:false;initial-value:100%}@property --tw-ring-color{syntax:"*";inherits:false}@property --tw-ring-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-inset-ring-color{syntax:"*";inherits:false}@property --tw-inset-ring-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-ring-inset{syntax:"*";inherits:false}@property --tw-ring-offset-width{syntax:"<length>";inherits:false;initial-value:0}@property --tw-ring-offset-color{syntax:"*";inherits:false;initial-value:#fff}@property --tw-ring-offset-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-blur{syntax:"*";inherits:false}@property --tw-brightness{syntax:"*";inherits:false}@property --tw-contrast{syntax:"*";inherits:false}@property --tw-grayscale{syntax:"*";inherits:false}@property --tw-hue-rotate{syntax:"*";inherits:false}@property --tw-invert{syntax:"*";inherits:false}@property --tw-opacity{syntax:"*";inherits:false}@property --tw-saturate{syntax:"*";inherits:false}@property --tw-sepia{syntax:"*";inherits:false}@property --tw-drop-shadow{syntax:"*";inherits:false}@property --tw-drop-shadow-color{syntax:"*";inherits:false}@property --tw-drop-shadow-alpha{syntax:"<percentage>";inherits:false;initial-value:100%}@property --tw-drop-shadow-size{syntax:"*";inherits:false}@property --tw-backdrop-blur{syntax:"*";inherits:false}@property --tw-backdrop-brightness{syntax:"*";inherits:false}@property --tw-backdrop-contrast{syntax:"*";inherits:false}@property --tw-backdrop-grayscale{syntax:"*";inherits:false}@property --tw-backdrop-hue-rotate{syntax:"*";inherits:false}@property --tw-backdrop-invert{syntax:"*";inherits:false}@property --tw-backdrop-opacity{syntax:"*";inherits:false}@property --tw-backdrop-saturate{syntax:"*";inherits:false}@property --tw-backdrop-sepia{syntax:"*";inherits:false}@property --tw-duration{syntax:"*";inherits:false}@property --tw-ease{syntax:"*";inherits:false}';
const LS = (a) => a.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), US = (a) => a.replace(
  /^([A-Z])|[\s-_]+(\w)/g,
  (i, l, r) => r ? r.toUpperCase() : l.toLowerCase()
), kv = (a) => {
  const i = US(a);
  return i.charAt(0).toUpperCase() + i.slice(1);
}, m1 = (...a) => a.filter((i, l, r) => !!i && i.trim() !== "" && r.indexOf(i) === l).join(" ").trim(), BS = (a) => {
  for (const i in a)
    if (i.startsWith("aria-") || i === "role" || i === "title")
      return !0;
};
var HS = {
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
const qS = O.forwardRef(
  ({
    color: a = "currentColor",
    size: i = 24,
    strokeWidth: l = 2,
    absoluteStrokeWidth: r,
    className: f = "",
    children: d,
    iconNode: h,
    ...m
  }, y) => O.createElement(
    "svg",
    {
      ref: y,
      ...HS,
      width: i,
      height: i,
      stroke: a,
      strokeWidth: r ? Number(l) * 24 / Number(i) : l,
      className: m1("lucide", f),
      ...!d && !BS(m) && { "aria-hidden": "true" },
      ...m
    },
    [
      ...h.map(([x, v]) => O.createElement(x, v)),
      ...Array.isArray(d) ? d : [d]
    ]
  )
);
const ht = (a, i) => {
  const l = O.forwardRef(
    ({ className: r, ...f }, d) => O.createElement(qS, {
      ref: d,
      iconNode: i,
      className: m1(
        `lucide-${LS(kv(a))}`,
        `lucide-${a}`,
        r
      ),
      ...f
    })
  );
  return l.displayName = kv(a), l;
};
const YS = [
  [
    "path",
    {
      d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
      key: "169zse"
    }
  ]
], gn = ht("activity", YS);
const GS = [
  [
    "path",
    {
      d: "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z",
      key: "hh9hay"
    }
  ],
  ["path", { d: "m3.3 7 8.7 5 8.7-5", key: "g66t2b" }],
  ["path", { d: "M12 22V12", key: "d0xqtd" }]
], XS = ht("box", GS);
const $S = [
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
], ZS = ht("boxes", $S);
const KS = [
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
], Sd = ht("cable", KS);
const QS = [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]], p1 = ht("check", QS);
const PS = [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]], sh = ht("chevron-down", PS);
const JS = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3", key: "1u773s" }],
  ["path", { d: "M12 17h.01", key: "p32p05" }]
], FS = ht("circle-question-mark", JS);
const WS = [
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
], lh = ht("cpu", WS);
const IS = [
  ["ellipse", { cx: "12", cy: "5", rx: "9", ry: "3", key: "msslwz" }],
  ["path", { d: "M3 5V19A9 3 0 0 0 21 19V5", key: "1wlel7" }],
  ["path", { d: "M3 12A9 3 0 0 0 21 12", key: "mv7ke4" }]
], tT = ht("database", IS);
const eT = [
  ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
  ["path", { d: "M10 14 21 3", key: "gplh6r" }],
  ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]
], Av = ht("external-link", eT);
const nT = [
  [
    "path",
    {
      d: "M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z",
      key: "484a7f"
    }
  ],
  ["path", { d: "M12 12v.01", key: "u5ubse" }]
], g1 = ht("fan", nT);
const aT = [
  ["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", key: "1rqfz7" }],
  ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }],
  ["path", { d: "M10 9H8", key: "b1mrlr" }],
  ["path", { d: "M16 13H8", key: "t4e002" }],
  ["path", { d: "M16 17H8", key: "z1uh3a" }]
], iT = ht("file-text", aT);
const sT = [
  ["path", { d: "m12 14 4-4", key: "9kzdfg" }],
  ["path", { d: "M3.34 19a10 10 0 1 1 17.32 0", key: "19p75a" }]
], lT = ht("gauge", sT);
const rT = [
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
], v1 = ht("hard-drive", rT);
const oT = [
  [
    "path",
    {
      d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",
      key: "1s6t7t"
    }
  ],
  ["circle", { cx: "16.5", cy: "7.5", r: ".5", fill: "currentColor", key: "w0ekpg" }]
], cT = ht("key-round", oT);
const uT = [
  ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1", key: "1g98yp" }],
  ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1", key: "6d4xhi" }],
  ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1", key: "nxv5o0" }],
  ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1", key: "1bb6yr" }]
], fT = ht("layout-grid", uT);
const dT = [
  ["path", { d: "M13 5h8", key: "a7qcls" }],
  ["path", { d: "M13 12h8", key: "h98zly" }],
  ["path", { d: "M13 19h8", key: "c3s6r1" }],
  ["path", { d: "m3 17 2 2 4-4", key: "1jhpwq" }],
  ["path", { d: "m3 7 2 2 4-4", key: "1obspn" }]
], hT = ht("list-checks", dT);
const mT = [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
], If = ht("lock", mT);
const pT = [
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
], gT = ht("memory-stick", pT);
const vT = [
  [
    "path",
    {
      d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
      key: "kfwtm"
    }
  ]
], y1 = ht("moon", vT);
const yT = [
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
], xT = ht("pin-off", yT);
const bT = [
  ["path", { d: "M12 17v5", key: "bb1du9" }],
  [
    "path",
    {
      d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z",
      key: "1nkz8b"
    }
  ]
], wT = ht("pin", bT);
const ST = [
  [
    "path",
    {
      d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
      key: "10ikf1"
    }
  ]
], TT = ht("play", ST);
const jT = [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
], rh = ht("plus", jT);
const NT = [
  ["path", { d: "M16.247 7.761a6 6 0 0 1 0 8.478", key: "1fwjs5" }],
  ["path", { d: "M19.075 4.933a10 10 0 0 1 0 14.134", key: "ehdyv1" }],
  ["path", { d: "M4.925 19.067a10 10 0 0 1 0-14.134", key: "1q22gi" }],
  ["path", { d: "M7.753 16.239a6 6 0 0 1 0-8.478", key: "r2q7qm" }],
  ["circle", { cx: "12", cy: "12", r: "2", key: "1c9p78" }]
], kT = ht("radio", NT);
const AT = [
  ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
  ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
  ["path", { d: "M8 16H3v5", key: "1cv678" }]
], Yl = ht("refresh-cw", AT);
const ET = [
  [
    "path",
    {
      d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
      key: "1c8476"
    }
  ],
  ["path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7", key: "1ydtos" }],
  ["path", { d: "M7 3v4a1 1 0 0 0 1 1h7", key: "t51u73" }]
], _T = ht("save", ET);
const MT = [
  ["path", { d: "M3 7V5a2 2 0 0 1 2-2h2", key: "aa7l1z" }],
  ["path", { d: "M17 3h2a2 2 0 0 1 2 2v2", key: "4qcy5o" }],
  ["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2", key: "6vwrx8" }],
  ["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2", key: "ioqczr" }],
  ["path", { d: "M7 12h10", key: "b7w52i" }]
], CT = ht("scan-line", MT);
const zT = [
  ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
], oh = ht("search", zT);
const OT = [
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
], Nl = ht("server-crash", OT);
const DT = [
  ["rect", { width: "20", height: "8", x: "2", y: "2", rx: "2", ry: "2", key: "ngkwjq" }],
  ["rect", { width: "20", height: "8", x: "2", y: "14", rx: "2", ry: "2", key: "iecqi9" }],
  ["line", { x1: "6", x2: "6.01", y1: "6", y2: "6", key: "16zg32" }],
  ["line", { x1: "6", x2: "6.01", y1: "18", y2: "18", key: "nzw8ys" }]
], Ts = ht("server", DT);
const RT = [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ],
  ["path", { d: "M12 8v4", key: "1got3b" }],
  ["path", { d: "M12 16h.01", key: "1drbdi" }]
], La = ht("shield-alert", RT);
const VT = [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
], x1 = ht("shield-check", VT);
const LT = [
  ["path", { d: "M10 8h4", key: "1sr2af" }],
  ["path", { d: "M12 21v-9", key: "17s77i" }],
  ["path", { d: "M12 8V3", key: "13r4qs" }],
  ["path", { d: "M17 16h4", key: "h1uq16" }],
  ["path", { d: "M19 12V3", key: "o1uvq1" }],
  ["path", { d: "M19 21v-5", key: "qua636" }],
  ["path", { d: "M3 14h4", key: "bcjad9" }],
  ["path", { d: "M5 10V3", key: "cb8scm" }],
  ["path", { d: "M5 21v-7", key: "1w1uti" }]
], UT = ht("sliders-vertical", LT);
const BT = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]
], HT = ht("square", BT);
const qT = [
  ["circle", { cx: "12", cy: "12", r: "4", key: "4exip2" }],
  ["path", { d: "M12 2v2", key: "tus03m" }],
  ["path", { d: "M12 20v2", key: "1lh1kg" }],
  ["path", { d: "m4.93 4.93 1.41 1.41", key: "149t6j" }],
  ["path", { d: "m17.66 17.66 1.41 1.41", key: "ptbguv" }],
  ["path", { d: "M2 12h2", key: "1t8f8n" }],
  ["path", { d: "M20 12h2", key: "1q8mjw" }],
  ["path", { d: "m6.34 17.66-1.41 1.41", key: "1m8zz5" }],
  ["path", { d: "m19.07 4.93-1.41 1.41", key: "1shlcs" }]
], b1 = ht("sun", qT);
const YT = [
  [
    "path",
    {
      d: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z",
      key: "vktsd0"
    }
  ],
  ["circle", { cx: "7.5", cy: "7.5", r: ".5", fill: "currentColor", key: "kqv944" }]
], GT = ht("tag", YT);
const XT = [
  ["path", { d: "M12 19h8", key: "baeox8" }],
  ["path", { d: "m4 17 6-6-6-6", key: "1yngyt" }]
], Td = ht("terminal", XT);
const $T = [
  ["path", { d: "M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z", key: "17jzev" }]
], ZT = ht("thermometer", $T);
const KT = [
  ["path", { d: "M10 11v6", key: "nco0om" }],
  ["path", { d: "M14 11v6", key: "outv1u" }],
  ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", key: "miytrc" }],
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", key: "e791ji" }]
], w1 = ht("trash-2", KT);
const QT = [
  [
    "path",
    {
      d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
      key: "wmoenq"
    }
  ],
  ["path", { d: "M12 9v4", key: "juzpu7" }],
  ["path", { d: "M12 17h.01", key: "p32p05" }]
], jd = ht("triangle-alert", QT);
const PT = [
  ["path", { d: "M12 20h.01", key: "zekei9" }],
  ["path", { d: "M8.5 16.429a5 5 0 0 1 7 0", key: "1bycff" }],
  ["path", { d: "M5 12.859a10 10 0 0 1 5.17-2.69", key: "1dl1wf" }],
  ["path", { d: "M19 12.859a10 10 0 0 0-2.007-1.523", key: "4k23kn" }],
  ["path", { d: "M2 8.82a15 15 0 0 1 4.177-2.643", key: "1grhjp" }],
  ["path", { d: "M22 8.82a15 15 0 0 0-11.288-3.764", key: "z3jwby" }],
  ["path", { d: "m2 2 20 20", key: "1ooewy" }]
], JT = ht("wifi-off", PT);
const FT = [
  ["path", { d: "M12 20h.01", key: "zekei9" }],
  ["path", { d: "M2 8.82a15 15 0 0 1 20 0", key: "dnpr2z" }],
  ["path", { d: "M5 12.859a10 10 0 0 1 14 0", key: "1x1e6c" }],
  ["path", { d: "M8.5 16.429a5 5 0 0 1 7 0", key: "1bycff" }]
], WT = ht("wifi", FT);
const IT = [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
], ch = ht("x", IT);
const tj = [
  [
    "path",
    {
      d: "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",
      key: "1xq2db"
    }
  ]
], vs = ht("zap", tj), uh = O.createContext({});
function Ua(a) {
  const i = O.useRef(null);
  return i.current === null && (i.current = a()), i.current;
}
const ej = typeof window < "u", Gl = ej ? O.useLayoutEffect : O.useEffect, ac = /* @__PURE__ */ O.createContext(null);
function fh(a, i) {
  a.indexOf(i) === -1 && a.push(i);
}
function Go(a, i) {
  const l = a.indexOf(i);
  l > -1 && a.splice(l, 1);
}
const Sn = (a, i, l) => l > i ? i : l < a ? a : l;
let ic = () => {
};
const Ba = {}, S1 = (a) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(a), T1 = (a) => typeof a == "object" && a !== null, j1 = (a) => /^0[^.\s]+$/u.test(a);
// @__NO_SIDE_EFFECTS__
function N1(a) {
  let i;
  return () => (i === void 0 && (i = a()), i);
}
const ze = /* @__NO_SIDE_EFFECTS__ */ (a) => a, Xl = (...a) => a.reduce((i, l) => (r) => l(i(r))), xs = /* @__NO_SIDE_EFFECTS__ */ (a, i, l) => {
  const r = i - a;
  return r ? (l - a) / r : 1;
};
class dh {
  constructor() {
    this.subscriptions = [];
  }
  add(i) {
    return fh(this.subscriptions, i), () => Go(this.subscriptions, i);
  }
  notify(i, l, r) {
    const f = this.subscriptions.length;
    if (f)
      if (f === 1)
        this.subscriptions[0](i, l, r);
      else
        for (let d = 0; d < f; d++) {
          const h = this.subscriptions[d];
          h && h(i, l, r);
        }
  }
  getSize() {
    return this.subscriptions.length;
  }
  clear() {
    this.subscriptions.length = 0;
  }
}
const $e = /* @__NO_SIDE_EFFECTS__ */ (a) => a * 1e3, en = /* @__NO_SIDE_EFFECTS__ */ (a) => a / 1e3, hh = /* @__NO_SIDE_EFFECTS__ */ (a, i) => i ? a * (1e3 / i) : 0, k1 = (a, i, l) => (((1 - 3 * l + 3 * i) * a + (3 * l - 6 * i)) * a + 3 * i) * a, nj = 1e-7, aj = 12;
function ij(a, i, l, r, f) {
  let d, h, m = 0;
  do
    h = i + (l - i) / 2, d = k1(h, r, f) - a, d > 0 ? l = h : i = h;
  while (Math.abs(d) > nj && ++m < aj);
  return h;
}
// @__NO_SIDE_EFFECTS__
function $l(a, i, l, r) {
  if (a === i && l === r)
    return ze;
  const f = (d) => ij(d, 0, 1, a, l);
  return (d) => d === 0 || d === 1 ? d : k1(f(d), i, r);
}
const A1 = /* @__NO_SIDE_EFFECTS__ */ (a) => (i) => i <= 0.5 ? a(2 * i) / 2 : (2 - a(2 * (1 - i))) / 2, E1 = /* @__NO_SIDE_EFFECTS__ */ (a) => (i) => 1 - a(1 - i), _1 = /* @__PURE__ */ $l(0.33, 1.53, 0.69, 0.99), mh = /* @__PURE__ */ E1(_1), M1 = /* @__PURE__ */ A1(mh), C1 = (a) => a >= 1 ? 1 : (a *= 2) < 1 ? 0.5 * mh(a) : 0.5 * (2 - Math.pow(2, -10 * (a - 1))), ph = (a) => 1 - Math.sin(Math.acos(a)), z1 = /* @__PURE__ */ E1(ph), O1 = /* @__PURE__ */ A1(ph), sj = /* @__PURE__ */ $l(0.42, 0, 1, 1), lj = /* @__PURE__ */ $l(0, 0, 0.58, 1), D1 = /* @__PURE__ */ $l(0.42, 0, 0.58, 1), rj = /* @__NO_SIDE_EFFECTS__ */ (a) => Array.isArray(a) && typeof a[0] != "number", R1 = /* @__NO_SIDE_EFFECTS__ */ (a) => Array.isArray(a) && typeof a[0] == "number", oj = {
  linear: ze,
  easeIn: sj,
  easeInOut: D1,
  easeOut: lj,
  circIn: ph,
  circInOut: O1,
  circOut: z1,
  backIn: mh,
  backInOut: M1,
  backOut: _1,
  anticipate: C1
}, cj = (a) => typeof a == "string", Ev = (a) => {
  if (/* @__PURE__ */ R1(a)) {
    ic(a.length === 4);
    const [i, l, r, f] = a;
    return /* @__PURE__ */ $l(i, l, r, f);
  } else if (cj(a))
    return oj[a];
  return a;
}, ko = [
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
function uj(a) {
  let i = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Set(), r = !1, f = !1;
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
      const T = g && r ? i : l;
      return v && d.add(x), T.add(x), x;
    },
    /**
     * Cancel the provided callback from running on the next frame.
     */
    cancel: (x) => {
      l.delete(x), d.delete(x);
    },
    /**
     * Execute all schedule callbacks.
     */
    process: (x) => {
      if (h = x, r) {
        f = !0;
        return;
      }
      r = !0;
      const v = i;
      i = l, l = v, i.forEach(m), i.clear(), r = !1, f && (f = !1, y.process(x));
    }
  };
  return y;
}
const fj = 40;
function V1(a, i) {
  let l = !1, r = !0;
  const f = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, d = () => l = !0, h = ko.reduce((L, H) => (L[H] = uj(d), L), {}), { setup: m, read: y, resolveKeyframes: x, preUpdate: v, update: g, preRender: w, render: T, postRender: A } = h, k = () => {
    const L = Ba.useManualTiming, H = L ? f.timestamp : performance.now();
    l = !1, L || (f.delta = r ? 1e3 / 60 : Math.max(Math.min(H - f.timestamp, fj), 1)), f.timestamp = H, f.isProcessing = !0, m.process(f), y.process(f), x.process(f), v.process(f), g.process(f), w.process(f), T.process(f), A.process(f), f.isProcessing = !1, l && i && (r = !1, a(k));
  }, C = () => {
    l = !0, r = !0, f.isProcessing || a(k);
  };
  return { schedule: ko.reduce((L, H) => {
    const K = h[H];
    return L[H] = (Y, Q = !1, G = !1) => (l || C(), K.schedule(Y, Q, G)), L;
  }, {}), cancel: (L) => {
    for (let H = 0; H < ko.length; H++)
      h[ko[H]].cancel(L);
  }, state: f, steps: h };
}
const { schedule: Nt, cancel: an, state: ue, steps: td } = /* @__PURE__ */ V1(typeof requestAnimationFrame < "u" ? requestAnimationFrame : ze, !0);
let Ro;
function dj() {
  Ro = void 0;
}
const je = {
  now: () => (Ro === void 0 && je.set(ue.isProcessing || Ba.useManualTiming ? ue.timestamp : performance.now()), Ro),
  set: (a) => {
    Ro = a, queueMicrotask(dj);
  }
}, L1 = (a) => (i) => typeof i == "string" && i.startsWith(a), U1 = /* @__PURE__ */ L1("--"), hj = /* @__PURE__ */ L1("var(--"), gh = (a) => hj(a) ? mj.test(a.split("/*")[0].trim()) : !1, mj = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function _v(a) {
  return typeof a != "string" ? !1 : a.split("/*")[0].includes("var(--");
}
const js = {
  test: (a) => typeof a == "number",
  parse: parseFloat,
  transform: (a) => a
}, Ul = {
  ...js,
  transform: (a) => Sn(0, 1, a)
}, Ao = {
  ...js,
  default: 1
}, Cl = (a) => Math.round(a * 1e5) / 1e5, vh = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function pj(a) {
  return a == null;
}
const gj = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, yh = (a, i) => (l) => !!(typeof l == "string" && gj.test(l) && l.startsWith(a) || i && !pj(l) && Object.prototype.hasOwnProperty.call(l, i)), B1 = (a, i, l) => (r) => {
  if (typeof r != "string")
    return r;
  const [f, d, h, m] = r.match(vh);
  return {
    [a]: parseFloat(f),
    [i]: parseFloat(d),
    [l]: parseFloat(h),
    alpha: m !== void 0 ? parseFloat(m) : 1
  };
}, vj = (a) => Sn(0, 255, a), ed = {
  ...js,
  transform: (a) => Math.round(vj(a))
}, mi = {
  test: /* @__PURE__ */ yh("rgb", "red"),
  parse: /* @__PURE__ */ B1("red", "green", "blue"),
  transform: ({ red: a, green: i, blue: l, alpha: r = 1 }) => "rgba(" + ed.transform(a) + ", " + ed.transform(i) + ", " + ed.transform(l) + ", " + Cl(Ul.transform(r)) + ")"
};
function yj(a) {
  let i = "", l = "", r = "", f = "";
  return a.length > 5 ? (i = a.substring(1, 3), l = a.substring(3, 5), r = a.substring(5, 7), f = a.substring(7, 9)) : (i = a.substring(1, 2), l = a.substring(2, 3), r = a.substring(3, 4), f = a.substring(4, 5), i += i, l += l, r += r, f += f), {
    red: parseInt(i, 16),
    green: parseInt(l, 16),
    blue: parseInt(r, 16),
    alpha: f ? parseInt(f, 16) / 255 : 1
  };
}
const Nd = {
  test: /* @__PURE__ */ yh("#"),
  parse: yj,
  transform: mi.transform
}, Zl = /* @__NO_SIDE_EFFECTS__ */ (a) => ({
  test: (i) => typeof i == "string" && i.endsWith(a) && i.split(" ").length === 1,
  parse: parseFloat,
  transform: (i) => `${i}${a}`
}), ia = /* @__PURE__ */ Zl("deg"), Hn = /* @__PURE__ */ Zl("%"), tt = /* @__PURE__ */ Zl("px"), xj = /* @__PURE__ */ Zl("vh"), bj = /* @__PURE__ */ Zl("vw"), Mv = {
  ...Hn,
  parse: (a) => Hn.parse(a) / 100,
  transform: (a) => Hn.transform(a * 100)
}, hs = {
  test: /* @__PURE__ */ yh("hsl", "hue"),
  parse: /* @__PURE__ */ B1("hue", "saturation", "lightness"),
  transform: ({ hue: a, saturation: i, lightness: l, alpha: r = 1 }) => "hsla(" + Math.round(a) + ", " + Hn.transform(Cl(i)) + ", " + Hn.transform(Cl(l)) + ", " + Cl(Ul.transform(r)) + ")"
}, ne = {
  test: (a) => mi.test(a) || Nd.test(a) || hs.test(a),
  parse: (a) => mi.test(a) ? mi.parse(a) : hs.test(a) ? hs.parse(a) : Nd.parse(a),
  transform: (a) => typeof a == "string" ? a : a.hasOwnProperty("red") ? mi.transform(a) : hs.transform(a),
  getAnimatableNone: (a) => {
    const i = ne.parse(a);
    return i.alpha = 0, ne.transform(i);
  }
}, wj = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;
function Sj(a) {
  return isNaN(a) && typeof a == "string" && (a.match(vh)?.length || 0) + (a.match(wj)?.length || 0) > 0;
}
const H1 = "number", q1 = "color", Tj = "var", jj = "var(", Cv = "${}", Nj = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function bs(a) {
  const i = a.toString(), l = [], r = {
    color: [],
    number: [],
    var: []
  }, f = [];
  let d = 0;
  const m = i.replace(Nj, (y) => (ne.test(y) ? (r.color.push(d), f.push(q1), l.push(ne.parse(y))) : y.startsWith(jj) ? (r.var.push(d), f.push(Tj), l.push(y)) : (r.number.push(d), f.push(H1), l.push(parseFloat(y))), ++d, Cv)).split(Cv);
  return { values: l, split: m, indexes: r, types: f };
}
function kj(a) {
  return bs(a).values;
}
function Y1({ split: a, types: i }) {
  const l = a.length;
  return (r) => {
    let f = "";
    for (let d = 0; d < l; d++)
      if (f += a[d], r[d] !== void 0) {
        const h = i[d];
        h === H1 ? f += Cl(r[d]) : h === q1 ? f += ne.transform(r[d]) : f += r[d];
      }
    return f;
  };
}
function Aj(a) {
  return Y1(bs(a));
}
const Ej = (a) => typeof a == "number" ? 0 : ne.test(a) ? ne.getAnimatableNone(a) : a, _j = (a, i) => typeof a == "number" ? i?.trim().endsWith("/") ? a : 0 : Ej(a);
function Mj(a) {
  const i = bs(a);
  return Y1(i)(i.values.map((r, f) => _j(r, i.split[f])));
}
const xn = {
  test: Sj,
  parse: kj,
  createTransformer: Aj,
  getAnimatableNone: Mj
};
function nd(a, i, l) {
  return l < 0 && (l += 1), l > 1 && (l -= 1), l < 1 / 6 ? a + (i - a) * 6 * l : l < 1 / 2 ? i : l < 2 / 3 ? a + (i - a) * (2 / 3 - l) * 6 : a;
}
function Cj({ hue: a, saturation: i, lightness: l, alpha: r }) {
  a /= 360, i /= 100, l /= 100;
  let f = 0, d = 0, h = 0;
  if (!i)
    f = d = h = l;
  else {
    const m = l < 0.5 ? l * (1 + i) : l + i - l * i, y = 2 * l - m;
    f = nd(y, m, a + 1 / 3), d = nd(y, m, a), h = nd(y, m, a - 1 / 3);
  }
  return {
    red: Math.round(f * 255),
    green: Math.round(d * 255),
    blue: Math.round(h * 255),
    alpha: r
  };
}
function Xo(a, i) {
  return (l) => l > 0 ? i : a;
}
const Bt = (a, i, l) => a + (i - a) * l, ad = (a, i, l) => {
  const r = a * a, f = l * (i * i - r) + r;
  return f < 0 ? 0 : Math.sqrt(f);
}, zj = [Nd, mi, hs], Oj = (a) => zj.find((i) => i.test(a));
function zv(a) {
  const i = Oj(a);
  if (!i)
    return !1;
  let l = i.parse(a);
  return i === hs && (l = Cj(l)), l;
}
const Ov = (a, i) => {
  const l = zv(a), r = zv(i);
  if (!l || !r)
    return Xo(a, i);
  const f = { ...l };
  return (d) => (f.red = ad(l.red, r.red, d), f.green = ad(l.green, r.green, d), f.blue = ad(l.blue, r.blue, d), f.alpha = Bt(l.alpha, r.alpha, d), mi.transform(f));
}, kd = /* @__PURE__ */ new Set(["none", "hidden"]);
function Dj(a, i) {
  return kd.has(a) ? (l) => l <= 0 ? a : i : (l) => l >= 1 ? i : a;
}
function Rj(a, i) {
  return (l) => Bt(a, i, l);
}
function xh(a) {
  return typeof a == "number" ? Rj : typeof a == "string" ? gh(a) ? Xo : ne.test(a) ? Ov : Uj : Array.isArray(a) ? G1 : typeof a == "object" ? ne.test(a) ? Ov : Vj : Xo;
}
function G1(a, i) {
  const l = [...a], r = l.length, f = a.map((d, h) => xh(d)(d, i[h]));
  return (d) => {
    for (let h = 0; h < r; h++)
      l[h] = f[h](d);
    return l;
  };
}
function Vj(a, i) {
  const l = { ...a, ...i }, r = {};
  for (const f in l)
    a[f] !== void 0 && i[f] !== void 0 && (r[f] = xh(a[f])(a[f], i[f]));
  return (f) => {
    for (const d in r)
      l[d] = r[d](f);
    return l;
  };
}
function Lj(a, i) {
  const l = [], r = { color: 0, var: 0, number: 0 };
  for (let f = 0; f < i.values.length; f++) {
    const d = i.types[f], h = a.indexes[d][r[d]], m = a.values[h] ?? 0;
    l[f] = m, r[d]++;
  }
  return l;
}
const Uj = (a, i) => {
  const l = xn.createTransformer(i), r = bs(a), f = bs(i);
  return r.indexes.var.length === f.indexes.var.length && r.indexes.color.length === f.indexes.color.length && r.indexes.number.length >= f.indexes.number.length ? kd.has(a) && !f.values.length || kd.has(i) && !r.values.length ? Dj(a, i) : Xl(G1(Lj(r, f), f.values), l) : Xo(a, i);
};
function X1(a, i, l) {
  return typeof a == "number" && typeof i == "number" && typeof l == "number" ? Bt(a, i, l) : xh(a)(a, i);
}
const Bj = (a) => {
  const i = ({ timestamp: l }) => a(l);
  return {
    start: (l = !0) => Nt.update(i, l),
    stop: () => an(i),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => ue.isProcessing ? ue.timestamp : je.now()
  };
}, $1 = (a, i, l = 10) => {
  let r = "";
  const f = Math.max(Math.round(i / l), 2);
  for (let d = 0; d < f; d++)
    r += Math.round(a(d / (f - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${r.substring(0, r.length - 2)})`;
}, $o = 2e4;
function bh(a) {
  let i = 0;
  const l = 50;
  let r = a.next(i);
  for (; !r.done && i < $o; )
    i += l, r = a.next(i);
  return i >= $o ? 1 / 0 : i;
}
function Hj(a, i = 100, l) {
  const r = l({ ...a, keyframes: [0, i] }), f = Math.min(bh(r), $o);
  return {
    type: "keyframes",
    ease: (d) => r.next(f * d).value / i,
    duration: /* @__PURE__ */ en(f)
  };
}
const Qt = {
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
function Ad(a, i) {
  return a * Math.sqrt(1 - i * i);
}
const qj = 12;
function Yj(a, i, l) {
  let r = l;
  for (let f = 1; f < qj; f++)
    r = r - a(r) / i(r);
  return r;
}
const id = 1e-3;
function Gj({ duration: a = Qt.duration, bounce: i = Qt.bounce, velocity: l = Qt.velocity, mass: r = Qt.mass }) {
  let f, d, h = 1 - i;
  h = Sn(Qt.minDamping, Qt.maxDamping, h), a = Sn(Qt.minDuration, Qt.maxDuration, /* @__PURE__ */ en(a)), h < 1 ? (f = (x) => {
    const v = x * h, g = v * a, w = v - l, T = Ad(x, h), A = Math.exp(-g);
    return id - w / T * A;
  }, d = (x) => {
    const g = x * h * a, w = g * l + l, T = Math.pow(h, 2) * Math.pow(x, 2) * a, A = Math.exp(-g), k = Ad(Math.pow(x, 2), h);
    return (-f(x) + id > 0 ? -1 : 1) * ((w - T) * A) / k;
  }) : (f = (x) => {
    const v = Math.exp(-x * a), g = (x - l) * a + 1;
    return -id + v * g;
  }, d = (x) => {
    const v = Math.exp(-x * a), g = (l - x) * (a * a);
    return v * g;
  });
  const m = 5 / a, y = Yj(f, d, m);
  if (a = /* @__PURE__ */ $e(a), isNaN(y))
    return {
      stiffness: Qt.stiffness,
      damping: Qt.damping,
      duration: a
    };
  {
    const x = Math.pow(y, 2) * r;
    return {
      stiffness: x,
      damping: h * 2 * Math.sqrt(r * x),
      duration: a
    };
  }
}
const Xj = ["duration", "bounce"], $j = ["stiffness", "damping", "mass"];
function Dv(a, i) {
  return i.some((l) => a[l] !== void 0);
}
function Zj(a) {
  let i = {
    velocity: Qt.velocity,
    stiffness: Qt.stiffness,
    damping: Qt.damping,
    mass: Qt.mass,
    isResolvedFromDuration: !1,
    ...a
  };
  if (!Dv(a, $j) && Dv(a, Xj))
    if (i.velocity = 0, a.visualDuration) {
      const l = a.visualDuration, r = 2 * Math.PI / (l * 1.2), f = r * r, d = 2 * Sn(0.05, 1, 1 - (a.bounce || 0)) * Math.sqrt(f);
      i = {
        ...i,
        mass: Qt.mass,
        stiffness: f,
        damping: d
      };
    } else {
      const l = Gj({ ...a, velocity: 0 });
      i = {
        ...i,
        ...l,
        mass: Qt.mass
      }, i.isResolvedFromDuration = !0;
    }
  return i;
}
function Zo(a = Qt.visualDuration, i = Qt.bounce) {
  const l = typeof a != "object" ? {
    visualDuration: a,
    keyframes: [0, 1],
    bounce: i
  } : a;
  let { restSpeed: r, restDelta: f } = l;
  const d = l.keyframes[0], h = l.keyframes[l.keyframes.length - 1], m = { done: !1, value: d }, { stiffness: y, damping: x, mass: v, duration: g, velocity: w, isResolvedFromDuration: T } = Zj({
    ...l,
    velocity: -/* @__PURE__ */ en(l.velocity || 0)
  }), A = w || 0, k = x / (2 * Math.sqrt(y * v)), C = h - d, V = /* @__PURE__ */ en(Math.sqrt(y / v)), q = Math.abs(C) < 5;
  r || (r = q ? Qt.restSpeed.granular : Qt.restSpeed.default), f || (f = q ? Qt.restDelta.granular : Qt.restDelta.default);
  let L, H, K, Y, Q, G;
  if (k < 1)
    K = Ad(V, k), Y = (A + k * V * C) / K, L = (P) => {
      const rt = Math.exp(-k * V * P);
      return h - rt * (Y * Math.sin(K * P) + C * Math.cos(K * P));
    }, Q = k * V * Y + C * K, G = k * V * C - Y * K, H = (P) => Math.exp(-k * V * P) * (Q * Math.sin(K * P) + G * Math.cos(K * P));
  else if (k === 1) {
    L = (rt) => h - Math.exp(-V * rt) * (C + (A + V * C) * rt);
    const P = A + V * C;
    H = (rt) => Math.exp(-V * rt) * (V * P * rt - A);
  } else {
    const P = V * Math.sqrt(k * k - 1);
    L = (Gt) => {
      const Ct = Math.exp(-k * V * Gt), X = Math.min(P * Gt, 300);
      return h - Ct * ((A + k * V * C) * Math.sinh(X) + P * C * Math.cosh(X)) / P;
    };
    const rt = (A + k * V * C) / P, Z = k * V * rt - C * P, Lt = k * V * C - rt * P;
    H = (Gt) => {
      const Ct = Math.exp(-k * V * Gt), X = Math.min(P * Gt, 300);
      return Ct * (Z * Math.sinh(X) + Lt * Math.cosh(X));
    };
  }
  const at = {
    calculatedDuration: T && g || null,
    velocity: (P) => /* @__PURE__ */ $e(H(P)),
    next: (P) => {
      if (!T && k < 1) {
        const Z = Math.exp(-k * V * P), Lt = Math.sin(K * P), Gt = Math.cos(K * P), Ct = h - Z * (Y * Lt + C * Gt), X = /* @__PURE__ */ $e(Z * (Q * Lt + G * Gt));
        return m.done = Math.abs(X) <= r && Math.abs(h - Ct) <= f, m.value = m.done ? h : Ct, m;
      }
      const rt = L(P);
      if (T)
        m.done = P >= g;
      else {
        const Z = /* @__PURE__ */ $e(H(P));
        m.done = Math.abs(Z) <= r && Math.abs(h - rt) <= f;
      }
      return m.value = m.done ? h : rt, m;
    },
    toString: () => {
      const P = Math.min(bh(at), $o), rt = $1((Z) => at.next(P * Z).value, P, 30);
      return P + "ms " + rt;
    },
    toTransition: () => {
    }
  };
  return at;
}
Zo.applyToOptions = (a) => {
  const i = Hj(a, 100, Zo);
  return a.ease = i.ease, a.duration = /* @__PURE__ */ $e(i.duration), a.type = "keyframes", a;
};
const Kj = 5;
function Z1(a, i, l) {
  const r = Math.max(i - Kj, 0);
  return /* @__PURE__ */ hh(l - a(r), i - r);
}
function Ed({ keyframes: a, velocity: i = 0, power: l = 0.8, timeConstant: r = 325, bounceDamping: f = 10, bounceStiffness: d = 500, modifyTarget: h, min: m, max: y, restDelta: x = 0.5, restSpeed: v }) {
  const g = a[0], w = {
    done: !1,
    value: g
  }, T = (G) => m !== void 0 && G < m || y !== void 0 && G > y, A = (G) => m === void 0 ? y : y === void 0 || Math.abs(m - G) < Math.abs(y - G) ? m : y;
  let k = l * i;
  const C = g + k, V = h === void 0 ? C : h(C);
  V !== C && (k = V - g);
  const q = (G) => -k * Math.exp(-G / r), L = (G) => V + q(G), H = (G) => {
    const at = q(G), P = L(G);
    w.done = Math.abs(at) <= x, w.value = w.done ? V : P;
  };
  let K, Y;
  const Q = (G) => {
    T(w.value) && (K = G, Y = Zo({
      keyframes: [w.value, A(w.value)],
      velocity: Z1(L, G, w.value),
      // TODO: This should be passing * 1000
      damping: f,
      stiffness: d,
      restDelta: x,
      restSpeed: v
    }));
  };
  return Q(0), {
    calculatedDuration: null,
    next: (G) => {
      let at = !1;
      return !Y && K === void 0 && (at = !0, H(G), Q(G)), K !== void 0 && G >= K ? Y.next(G - K) : (!at && H(G), w);
    }
  };
}
function Qj(a, i, l) {
  const r = [], f = l || Ba.mix || X1, d = a.length - 1;
  for (let h = 0; h < d; h++) {
    let m = f(a[h], a[h + 1]);
    if (i) {
      const y = Array.isArray(i) ? i[h] || ze : i;
      m = Xl(y, m);
    }
    r.push(m);
  }
  return r;
}
function wh(a, i, { clamp: l = !0, ease: r, mixer: f } = {}) {
  const d = a.length;
  if (ic(d === i.length), d === 1)
    return () => i[0];
  if (d === 2 && i[0] === i[1])
    return () => i[1];
  const h = a[0] === a[1];
  a[0] > a[d - 1] && (a = [...a].reverse(), i = [...i].reverse());
  const m = Qj(i, r, f), y = m.length, x = (v) => {
    if (h && v < a[0])
      return i[0];
    let g = 0;
    if (y > 1)
      for (; g < a.length - 2 && !(v < a[g + 1]); g++)
        ;
    const w = /* @__PURE__ */ xs(a[g], a[g + 1], v);
    return m[g](w);
  };
  return l ? (v) => x(Sn(a[0], a[d - 1], v)) : x;
}
function Pj(a, i) {
  const l = a[a.length - 1];
  for (let r = 1; r <= i; r++) {
    const f = /* @__PURE__ */ xs(0, i, r);
    a.push(Bt(l, 1, f));
  }
}
function K1(a) {
  const i = [0];
  return Pj(i, a.length - 1), i;
}
function Jj(a, i) {
  return a.map((l) => l * i);
}
function Fj(a, i) {
  return a.map(() => i || D1).splice(0, a.length - 1);
}
function zl({ duration: a = 300, keyframes: i, times: l, ease: r = "easeInOut" }) {
  const f = /* @__PURE__ */ rj(r) ? r.map(Ev) : Ev(r), d = {
    done: !1,
    value: i[0]
  }, h = Jj(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    l && l.length === i.length ? l : K1(i),
    a
  ), m = wh(h, i, {
    ease: Array.isArray(f) ? f : Fj(i, f)
  });
  return {
    calculatedDuration: a,
    next: (y) => (d.value = m(y), d.done = y >= a, d)
  };
}
const Wj = (a) => a !== null;
function sc(a, { repeat: i, repeatType: l = "loop" }, r, f = 1) {
  const d = a.filter(Wj), m = f < 0 || i && l !== "loop" && i % 2 === 1 ? 0 : d.length - 1;
  return !m || r === void 0 ? d[m] : r;
}
const Ij = {
  decay: Ed,
  inertia: Ed,
  tween: zl,
  keyframes: zl,
  spring: Zo
};
function Q1(a) {
  typeof a.type == "string" && (a.type = Ij[a.type]);
}
class Sh {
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
  then(i, l) {
    return this.finished.then(i, l);
  }
}
const tN = (a) => a / 100;
class Bl extends Sh {
  constructor(i) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: l } = this.options;
      l && l.updatedAt !== je.now() && this.tick(je.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = i, this.initAnimation(), this.play(), i.autoplay === !1 && this.pause();
  }
  initAnimation() {
    const { options: i } = this;
    Q1(i);
    const { type: l = zl, repeat: r = 0, repeatDelay: f = 0, repeatType: d, velocity: h = 0 } = i;
    let { keyframes: m } = i;
    const y = l || zl;
    y !== zl && typeof m[0] != "number" && (this.mixKeyframes = Xl(tN, X1(m[0], m[1])), m = [0, 100]);
    const x = y({ ...i, keyframes: m });
    d === "mirror" && (this.mirroredGenerator = y({
      ...i,
      keyframes: [...m].reverse(),
      velocity: -h
    })), x.calculatedDuration === null && (x.calculatedDuration = bh(x));
    const { calculatedDuration: v } = x;
    this.calculatedDuration = v, this.resolvedDuration = v + f, this.totalDuration = this.resolvedDuration * (r + 1) - f, this.generator = x;
  }
  updateTime(i) {
    const l = Math.round(i - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? this.currentTime = this.holdTime : this.currentTime = l;
  }
  tick(i, l = !1) {
    const { generator: r, totalDuration: f, mixKeyframes: d, mirroredGenerator: h, resolvedDuration: m, calculatedDuration: y } = this;
    if (this.startTime === null)
      return r.next(0);
    const { delay: x = 0, keyframes: v, repeat: g, repeatType: w, repeatDelay: T, type: A, onUpdate: k, finalKeyframe: C } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, i) : this.speed < 0 && (this.startTime = Math.min(i - f / this.speed, this.startTime)), l ? this.currentTime = i : this.updateTime(i);
    const V = this.currentTime - x * (this.playbackSpeed >= 0 ? 1 : -1), q = this.playbackSpeed >= 0 ? V < 0 : V > f;
    this.currentTime = Math.max(V, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = f);
    let L = this.currentTime, H = r;
    if (g) {
      const G = Math.min(this.currentTime, f) / m;
      let at = Math.floor(G), P = G % 1;
      !P && G >= 1 && (P = 1), P === 1 && at--, at = Math.min(at, g + 1), at % 2 && (w === "reverse" ? (P = 1 - P, T && (P -= T / m)) : w === "mirror" && (H = h)), L = Sn(0, 1, P) * m;
    }
    let K;
    q ? (this.delayState.value = v[0], K = this.delayState) : K = H.next(L), d && !q && (K.value = d(K.value));
    let { done: Y } = K;
    !q && y !== null && (Y = this.playbackSpeed >= 0 ? this.currentTime >= f : this.currentTime <= 0);
    const Q = this.holdTime === null && (this.state === "finished" || this.state === "running" && Y);
    return Q && A !== Ed && (K.value = sc(v, this.options, C, this.speed)), k && k(K.value), Q && this.finish(), K;
  }
  /**
   * Allows the returned animation to be awaited or promise-chained. Currently
   * resolves when the animation finishes at all but in a future update could/should
   * reject if its cancels.
   */
  then(i, l) {
    return this.finished.then(i, l);
  }
  get duration() {
    return /* @__PURE__ */ en(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: i = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ en(i);
  }
  get time() {
    return /* @__PURE__ */ en(this.currentTime);
  }
  set time(i) {
    i = /* @__PURE__ */ $e(i), this.currentTime = i, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = i : this.driver && (this.startTime = this.driver.now() - i / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = i, this.tick(i));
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
    const l = this.generator.next(i).value;
    return Z1((r) => this.generator.next(r).value, i, l);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(i) {
    const l = this.playbackSpeed !== i;
    l && this.driver && this.updateTime(je.now()), this.playbackSpeed = i, l && this.driver && (this.time = /* @__PURE__ */ en(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: i = Bj, startTime: l } = this.options;
    this.driver || (this.driver = i((f) => this.tick(f))), this.options.onPlay?.();
    const r = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = r) : this.holdTime !== null ? this.startTime = r - this.holdTime : this.startTime || (this.startTime = l ?? r), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(je.now()), this.holdTime = this.currentTime;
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
function eN(a) {
  for (let i = 1; i < a.length; i++)
    a[i] ?? (a[i] = a[i - 1]);
}
const pi = (a) => a * 180 / Math.PI, _d = (a) => {
  const i = pi(Math.atan2(a[1], a[0]));
  return Md(i);
}, nN = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (a) => (Math.abs(a[0]) + Math.abs(a[3])) / 2,
  rotate: _d,
  rotateZ: _d,
  skewX: (a) => pi(Math.atan(a[1])),
  skewY: (a) => pi(Math.atan(a[2])),
  skew: (a) => (Math.abs(a[1]) + Math.abs(a[2])) / 2
}, Md = (a) => (a = a % 360, a < 0 && (a += 360), a), Rv = _d, Vv = (a) => Math.sqrt(a[0] * a[0] + a[1] * a[1]), Lv = (a) => Math.sqrt(a[4] * a[4] + a[5] * a[5]), aN = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Vv,
  scaleY: Lv,
  scale: (a) => (Vv(a) + Lv(a)) / 2,
  rotateX: (a) => Md(pi(Math.atan2(a[6], a[5]))),
  rotateY: (a) => Md(pi(Math.atan2(-a[2], a[0]))),
  rotateZ: Rv,
  rotate: Rv,
  skewX: (a) => pi(Math.atan(a[4])),
  skewY: (a) => pi(Math.atan(a[1])),
  skew: (a) => (Math.abs(a[1]) + Math.abs(a[4])) / 2
};
function Cd(a) {
  return a.includes("scale") ? 1 : 0;
}
function zd(a, i) {
  if (!a || a === "none")
    return Cd(i);
  const l = a.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let r, f;
  if (l)
    r = aN, f = l;
  else {
    const m = a.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    r = nN, f = m;
  }
  if (!f)
    return Cd(i);
  const d = r[i], h = f[1].split(",").map(sN);
  return typeof d == "function" ? d(h) : h[d];
}
const iN = (a, i) => {
  const { transform: l = "none" } = getComputedStyle(a);
  return zd(l, i);
};
function sN(a) {
  return parseFloat(a.trim());
}
const Ns = [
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
], ks = /* @__PURE__ */ new Set([...Ns, "pathRotation"]), Uv = (a) => a === js || a === tt, lN = /* @__PURE__ */ new Set(["x", "y", "z"]), rN = Ns.filter((a) => !lN.has(a));
function oN(a) {
  const i = [];
  return rN.forEach((l) => {
    const r = a.getValue(l);
    r !== void 0 && (i.push([l, r.get()]), r.set(l.startsWith("scale") ? 1 : 0));
  }), i;
}
const Va = {
  // Dimensions
  width: ({ x: a }, { paddingLeft: i = "0", paddingRight: l = "0", boxSizing: r }) => {
    const f = a.max - a.min;
    return r === "border-box" ? f : f - parseFloat(i) - parseFloat(l);
  },
  height: ({ y: a }, { paddingTop: i = "0", paddingBottom: l = "0", boxSizing: r }) => {
    const f = a.max - a.min;
    return r === "border-box" ? f : f - parseFloat(i) - parseFloat(l);
  },
  top: (a, { top: i }) => parseFloat(i),
  left: (a, { left: i }) => parseFloat(i),
  bottom: ({ y: a }, { top: i }) => parseFloat(i) + (a.max - a.min),
  right: ({ x: a }, { left: i }) => parseFloat(i) + (a.max - a.min),
  // Transform
  x: (a, { transform: i }) => zd(i, "x"),
  y: (a, { transform: i }) => zd(i, "y")
};
Va.translateX = Va.x;
Va.translateY = Va.y;
const gi = /* @__PURE__ */ new Set();
let Od = !1, Dd = !1, Rd = !1;
function P1() {
  if (Dd) {
    const a = Array.from(gi).filter((r) => r.needsMeasurement), i = new Set(a.map((r) => r.element)), l = /* @__PURE__ */ new Map();
    i.forEach((r) => {
      const f = oN(r);
      f.length && (l.set(r, f), r.render());
    }), a.forEach((r) => r.measureInitialState()), i.forEach((r) => {
      r.render();
      const f = l.get(r);
      f && f.forEach(([d, h]) => {
        r.getValue(d)?.set(h);
      });
    }), a.forEach((r) => r.measureEndState()), a.forEach((r) => {
      r.suspendedScrollY !== void 0 && window.scrollTo(0, r.suspendedScrollY);
    });
  }
  Dd = !1, Od = !1, gi.forEach((a) => a.complete(Rd)), gi.clear();
}
function J1() {
  gi.forEach((a) => {
    a.readKeyframes(), a.needsMeasurement && (Dd = !0);
  });
}
function cN() {
  Rd = !0, J1(), P1(), Rd = !1;
}
class Th {
  constructor(i, l, r, f, d, h = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...i], this.onComplete = l, this.name = r, this.motionValue = f, this.element = d, this.isAsync = h;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (gi.add(this), Od || (Od = !0, Nt.read(J1), Nt.resolveKeyframes(P1))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: i, name: l, element: r, motionValue: f } = this;
    if (i[0] === null) {
      const d = f?.get(), h = i[i.length - 1];
      if (d !== void 0)
        i[0] = d;
      else if (r && l) {
        const m = r.readValue(l, h);
        m != null && (i[0] = m);
      }
      i[0] === void 0 && (i[0] = h), f && d === void 0 && f.set(i[0]);
    }
    eN(i);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, i), gi.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (gi.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const uN = (a) => a.startsWith("--");
function F1(a, i, l) {
  uN(i) ? a.style.setProperty(i, l) : a.style[i] = l;
}
const fN = {};
function jh(a, i) {
  const l = /* @__PURE__ */ N1(a);
  return () => fN[i] ?? l();
}
const Nh = /* @__PURE__ */ jh(() => window.ScrollTimeline !== void 0, "scrollTimeline"), W1 = /* @__PURE__ */ jh(() => window.ViewTimeline !== void 0, "viewTimeline"), I1 = /* @__PURE__ */ jh(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), El = ([a, i, l, r]) => `cubic-bezier(${a}, ${i}, ${l}, ${r})`, Bv = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ El([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ El([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ El([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ El([0.33, 1.53, 0.69, 0.99])
};
function tx(a, i) {
  if (a)
    return typeof a == "function" ? I1() ? $1(a, i) : "ease-out" : /* @__PURE__ */ R1(a) ? El(a) : Array.isArray(a) ? a.map((l) => tx(l, i) || Bv.easeOut) : Bv[a];
}
function dN(a, i, l, { delay: r = 0, duration: f = 300, repeat: d = 0, repeatType: h = "loop", ease: m = "easeOut", times: y } = {}, x = void 0) {
  const v = {
    [i]: l
  };
  y && (v.offset = y);
  const g = tx(m, f);
  Array.isArray(g) && (v.easing = g);
  const w = {
    delay: r,
    duration: f,
    easing: Array.isArray(g) ? "linear" : g,
    fill: "both",
    iterations: d + 1,
    direction: h === "reverse" ? "alternate" : "normal"
  };
  return x && (w.pseudoElement = x), a.animate(v, w);
}
function ex(a) {
  return typeof a == "function" && "applyToOptions" in a;
}
function hN({ type: a, ...i }) {
  return ex(a) && I1() ? a.applyToOptions(i) : (i.duration ?? (i.duration = 300), i.ease ?? (i.ease = "easeOut"), i);
}
class nx extends Sh {
  constructor(i) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !i)
      return;
    const { element: l, name: r, keyframes: f, pseudoElement: d, allowFlatten: h = !1, finalKeyframe: m, onComplete: y } = i;
    this.isPseudoElement = !!d, this.allowFlatten = h, this.options = i, ic(typeof i.type != "string");
    const x = hN(i);
    this.animation = dN(l, r, f, x, d), x.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !d) {
        const v = sc(f, this.options, m, this.speed);
        this.updateMotionValue && this.updateMotionValue(v), F1(l, r, v), this.animation.cancel();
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
    return /* @__PURE__ */ en(Number(i));
  }
  get iterationDuration() {
    const { delay: i = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ en(i);
  }
  get time() {
    return /* @__PURE__ */ en(Number(this.animation.currentTime) || 0);
  }
  set time(i) {
    const l = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ $e(i), l && this.animation.pause();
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
  attachTimeline({ timeline: i, rangeStart: l, rangeEnd: r, observe: f }) {
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, i && Nh() ? (this.animation.timeline = i, l && (this.animation.rangeStart = l), r && (this.animation.rangeEnd = r), ze) : f(this);
  }
}
const ax = {
  anticipate: C1,
  backInOut: M1,
  circInOut: O1
};
function mN(a) {
  return a in ax;
}
function pN(a) {
  typeof a.ease == "string" && mN(a.ease) && (a.ease = ax[a.ease]);
}
const sd = 10;
class gN extends nx {
  constructor(i) {
    pN(i), Q1(i), super(i), i.startTime !== void 0 && i.autoplay !== !1 && (this.startTime = i.startTime), this.options = i;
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
    const { motionValue: l, onUpdate: r, onComplete: f, element: d, ...h } = this.options;
    if (!l)
      return;
    if (i !== void 0) {
      l.set(i);
      return;
    }
    const m = new Bl({
      ...h,
      autoplay: !1
    }), y = Math.max(sd, je.now() - this.startTime), x = Sn(0, sd, y - sd), v = m.sample(y).value, { name: g } = this.options;
    d && g && F1(d, g, v), l.setWithVelocity(m.sample(Math.max(0, y - x)).value, v, x), m.stop();
  }
}
const Hv = (a, i) => i === "zIndex" ? !1 : !!(typeof a == "number" || Array.isArray(a) || typeof a == "string" && // It's animatable if we have a string
(xn.test(a) || a === "0") && // And it contains numbers and/or colors
!a.startsWith("url("));
function vN(a) {
  const i = a[0];
  if (a.length === 1)
    return !0;
  for (let l = 0; l < a.length; l++)
    if (a[l] !== i)
      return !0;
}
function yN(a, i, l, r) {
  const f = a[0];
  if (f === null)
    return !1;
  if (i === "display" || i === "visibility")
    return !0;
  const d = a[a.length - 1], h = Hv(f, i), m = Hv(d, i);
  return !h || !m ? !1 : vN(a) || (l === "spring" || ex(l)) && r;
}
function Vd(a) {
  a.duration = 0, a.type = "keyframes";
}
const ix = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), xN = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function bN(a) {
  for (let i = 0; i < a.length; i++)
    if (typeof a[i] == "string" && xN.test(a[i]))
      return !0;
  return !1;
}
const wN = /* @__PURE__ */ new Set([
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
]), SN = /* @__PURE__ */ N1(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function TN(a) {
  const { motionValue: i, name: l, repeatDelay: r, repeatType: f, damping: d, type: h, keyframes: m } = a, y = i?.owner?.current;
  if (!(y instanceof HTMLElement) && !(y instanceof SVGElement))
    return !1;
  const { onUpdate: x, transformTemplate: v } = i.owner.getProps();
  return SN() && l && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (ix.has(l) || wN.has(l) && bN(m)) && (l !== "transform" || !v) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !x && !r && f !== "mirror" && d !== 0 && h !== "inertia";
}
const jN = 40;
class NN extends Sh {
  constructor({ autoplay: i = !0, delay: l = 0, type: r = "keyframes", repeat: f = 0, repeatDelay: d = 0, repeatType: h = "loop", keyframes: m, name: y, motionValue: x, element: v, ...g }) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = je.now();
    const w = {
      autoplay: i,
      delay: l,
      type: r,
      repeat: f,
      repeatDelay: d,
      repeatType: h,
      name: y,
      motionValue: x,
      element: v,
      ...g
    }, T = v?.KeyframeResolver || Th;
    this.keyframeResolver = new T(m, (A, k, C) => this.onKeyframesResolved(A, k, w, !C), y, x, v), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(i, l, r, f) {
    this.keyframeResolver = void 0;
    const { name: d, type: h, velocity: m, delay: y, isHandoff: x, onUpdate: v } = r;
    this.resolvedAt = je.now();
    let g = !0;
    yN(i, d, h, m) || (g = !1, (Ba.instantAnimations || !y) && v?.(sc(i, r, l)), i[0] = i[i.length - 1], Vd(r), r.repeat = 0);
    const T = {
      startTime: f ? this.resolvedAt ? this.resolvedAt - this.createdAt > jN ? this.resolvedAt : this.createdAt : this.createdAt : void 0,
      finalKeyframe: l,
      ...r,
      keyframes: i
    }, A = g && !x && TN(T), k = T.motionValue?.owner?.current;
    let C;
    if (A)
      try {
        C = new gN({
          ...T,
          element: k
        });
      } catch {
        C = new Bl(T);
      }
    else
      C = new Bl(T);
    C.finished.then(() => {
      this.notifyFinished();
    }).catch(ze), this.pendingTimeline && (this.stopTimeline = C.attachTimeline(this.pendingTimeline), this.pendingTimeline = void 0), this._animation = C;
  }
  get finished() {
    return this._animation ? this.animation.finished : this._finished;
  }
  then(i, l) {
    return this.finished.finally(i).then(() => {
    });
  }
  get animation() {
    return this._animation || (this.keyframeResolver?.resume(), cN()), this._animation;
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
function sx(a, i, l, r = 0, f = 1) {
  const d = Array.from(a).sort((x, v) => x.sortNodePosition(v)).indexOf(i), h = a.size, m = (h - 1) * r;
  return typeof l == "function" ? l(d, h) : f === 1 ? d * r : m - d * r;
}
const qv = 30, kN = (a) => !isNaN(parseFloat(a)), Ol = {
  current: void 0
};
class AN {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(i, l = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (r) => {
      const f = je.now();
      if (this.updatedAt !== f && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(r), this.current !== this.prev && (this.events.change?.notify(this.current), this.dependents))
        for (const d of this.dependents)
          d.dirty();
    }, this.hasAnimated = !1, this.setCurrent(i), this.owner = l.owner;
  }
  setCurrent(i) {
    this.current = i, this.updatedAt = je.now(), this.canTrackVelocity === null && i !== void 0 && (this.canTrackVelocity = kN(this.current));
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
  on(i, l) {
    this.events[i] || (this.events[i] = new dh());
    const r = this.events[i].add(l);
    return i === "change" ? () => {
      r(), Nt.read(() => {
        this.events.change.getSize() || this.stop();
      });
    } : r;
  }
  clearListeners() {
    for (const i in this.events)
      this.events[i].clear();
  }
  /**
   * Attaches a passive effect to the `MotionValue`.
   */
  attach(i, l) {
    this.passiveEffect = i, this.stopPassiveEffect = l;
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
  setWithVelocity(i, l, r) {
    this.set(l), this.prev = void 0, this.prevFrameValue = i, this.prevUpdatedAt = this.updatedAt - r;
  }
  /**
   * Set the state of the `MotionValue`, stopping any active animations,
   * effects, and resets velocity to `0`.
   */
  jump(i, l = !0) {
    this.updateAndNotify(i), this.prev = i, this.prevUpdatedAt = this.prevFrameValue = void 0, l && this.stop(), this.stopPassiveEffect && this.stopPassiveEffect();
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
    return Ol.current && Ol.current.push(this), this.current;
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
    const i = je.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || i - this.updatedAt > qv)
      return 0;
    const l = Math.min(this.updatedAt - this.prevUpdatedAt, qv);
    return /* @__PURE__ */ hh(parseFloat(this.current) - parseFloat(this.prevFrameValue), l);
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
    return this.stop(), new Promise((l) => {
      this.hasAnimated = !0, this.animation = i(l), this.events.animationStart && this.events.animationStart.notify();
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
  return new AN(a, i);
}
function lx(a, i) {
  if (a?.inherit && i) {
    const { inherit: l, ...r } = a;
    return { ...i, ...r };
  }
  return a;
}
function kh(a, i) {
  const l = a?.[i] ?? a?.default ?? a;
  return l !== a ? lx(l, a) : l;
}
const EN = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, _N = (a) => ({
  type: "spring",
  stiffness: 550,
  damping: a === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), MN = {
  type: "keyframes",
  duration: 0.8
}, CN = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, zN = (a, { keyframes: i }) => i.length > 2 ? MN : ks.has(a) ? a.startsWith("scale") ? _N(i[1]) : EN : CN, ON = /* @__PURE__ */ new Set([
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
function DN(a) {
  for (const i in a)
    if (!ON.has(i))
      return !0;
  return !1;
}
const Ah = (a, i, l, r = {}, f, d) => (h) => {
  const m = kh(r, a) || {}, y = m.delay || r.delay || 0;
  let { elapsed: x = 0 } = r;
  x = x - /* @__PURE__ */ $e(y);
  const v = {
    keyframes: Array.isArray(l) ? l : [null, l],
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
  DN(m) || Object.assign(v, zN(a, v)), v.duration && (v.duration = /* @__PURE__ */ $e(v.duration)), v.repeatDelay && (v.repeatDelay = /* @__PURE__ */ $e(v.repeatDelay)), v.from !== void 0 && (v.keyframes[0] = v.from);
  let g = !1;
  if ((v.type === !1 || v.duration === 0 && !v.repeatDelay) && (Vd(v), v.delay === 0 && (g = !0)), (Ba.instantAnimations || Ba.skipAnimations || f?.shouldSkipAnimations || m.skipAnimations) && (g = !0, Vd(v), v.delay = 0), v.allowFlatten = !m.type && !m.ease, g && !d && i.get() !== void 0) {
    const w = sc(v.keyframes, m);
    if (w !== void 0) {
      Nt.update(() => {
        v.onUpdate(w), v.onComplete();
      });
      return;
    }
  }
  return m.isSync ? new Bl(v) : new NN(v);
}, RN = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function VN(a) {
  const i = RN.exec(a);
  if (!i)
    return [,];
  const [, l, r, f] = i;
  return [`--${l ?? r}`, f];
}
function rx(a, i, l = 1) {
  const [r, f] = VN(a);
  if (!r)
    return;
  const d = window.getComputedStyle(i).getPropertyValue(r);
  if (d) {
    const h = d.trim();
    return S1(h) ? parseFloat(h) : h;
  }
  return gh(f) ? rx(f, i, l + 1) : f;
}
function Yv(a) {
  const i = [{}, {}];
  return a?.values.forEach((l, r) => {
    i[0][r] = l.get(), i[1][r] = l.getVelocity();
  }), i;
}
function Eh(a, i, l, r) {
  if (typeof i == "function") {
    const [f, d] = Yv(r);
    i = i(l !== void 0 ? l : a.custom, f, d);
  }
  if (typeof i == "string" && (i = a.variants && a.variants[i]), typeof i == "function") {
    const [f, d] = Yv(r);
    i = i(l !== void 0 ? l : a.custom, f, d);
  }
  return i;
}
function vi(a, i, l) {
  const r = a.getProps();
  return Eh(r, i, l !== void 0 ? l : r.custom, a);
}
const ox = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Ns
]), Ld = (a) => Array.isArray(a);
function LN(a, i, l) {
  a.hasValue(i) ? a.getValue(i).set(l) : a.addValue(i, yn(l));
}
function UN(a) {
  return Ld(a) ? a[a.length - 1] || 0 : a;
}
function BN(a, i) {
  const l = vi(a, i);
  let { transitionEnd: r = {}, transition: f = {}, ...d } = l || {};
  d = { ...d, ...r };
  for (const h in d) {
    const m = UN(d[h]);
    LN(a, h, m);
  }
}
const se = (a) => !!(a && a.getVelocity);
function HN(a) {
  return !!(se(a) && a.add);
}
function Ud(a, i) {
  const l = a.getValue("willChange");
  if (HN(l))
    return l.add(i);
  if (!l && Ba.WillChange) {
    const r = new Ba.WillChange("auto");
    a.addValue("willChange", r), r.add(i);
  }
}
function _h(a) {
  return a.replace(/([A-Z])/g, (i) => `-${i.toLowerCase()}`);
}
const qN = "framerAppearId", cx = "data-" + _h(qN);
function ux(a) {
  return a.props[cx];
}
function YN({ protectedKeys: a, needsAnimating: i }, l) {
  const r = a.hasOwnProperty(l) && i[l] !== !0;
  return i[l] = !1, r;
}
function fx(a, i, { delay: l = 0, transitionOverride: r, type: f } = {}) {
  let { transition: d, transitionEnd: h, ...m } = i;
  const y = a.getDefaultTransition();
  d = d ? lx(d, y) : y;
  const x = d?.reduceMotion, v = d?.skipAnimations;
  r && (d = r);
  const g = [], w = f && a.animationState && a.animationState.getState()[f], T = d?.path;
  T && T.animateVisualElement(a, m, d, l, g);
  for (const A in m) {
    const k = a.getValue(A, a.latestValues[A] ?? null), C = m[A];
    if (C === void 0 || w && YN(w, A))
      continue;
    const V = {
      delay: l,
      ...kh(d || {}, A)
    };
    v && (V.skipAnimations = !0);
    const q = k.get();
    if (q !== void 0 && !k.isAnimating() && !Array.isArray(C) && C === q && !V.velocity) {
      Nt.update(() => k.set(C));
      continue;
    }
    let L = !1;
    if (window.MotionHandoffAnimation) {
      const Y = ux(a);
      if (Y) {
        const Q = window.MotionHandoffAnimation(Y, A, Nt);
        Q !== null && (V.startTime = Q, L = !0);
      }
    }
    Ud(a, A);
    const H = x ?? a.shouldReduceMotion;
    k.start(Ah(A, k, C, H && ox.has(A) ? { type: !1 } : V, a, L));
    const K = k.animation;
    K && g.push(K);
  }
  if (h) {
    const A = () => Nt.update(() => {
      h && BN(a, h);
    });
    g.length ? Promise.all(g).then(A) : A();
  }
  return g;
}
function Bd(a, i, l = {}) {
  const r = vi(a, i, l.type === "exit" ? a.presenceContext?.custom : void 0);
  let { transition: f = a.getDefaultTransition() || {} } = r || {};
  l.transitionOverride && (f = l.transitionOverride);
  const d = r ? () => Promise.all(fx(a, r, l)) : () => Promise.resolve(), h = a.variantChildren && a.variantChildren.size ? (y = 0) => {
    const { delayChildren: x = 0, staggerChildren: v, staggerDirection: g } = f;
    return GN(a, i, y, x, v, g, l);
  } : () => Promise.resolve(), { when: m } = f;
  if (m) {
    const [y, x] = m === "beforeChildren" ? [d, h] : [h, d];
    return y().then(() => x());
  } else
    return Promise.all([d(), h(l.delay)]);
}
function GN(a, i, l = 0, r = 0, f = 0, d = 1, h) {
  const m = [];
  for (const y of a.variantChildren)
    y.notify("AnimationStart", i), m.push(Bd(y, i, {
      ...h,
      delay: l + (typeof r == "function" ? 0 : r) + sx(a.variantChildren, y, r, f, d)
    }).then(() => y.notify("AnimationComplete", i)));
  return Promise.all(m);
}
function XN(a, i, l = {}) {
  a.notify("AnimationStart", i);
  let r;
  if (Array.isArray(i)) {
    const f = i.map((d) => Bd(a, d, l));
    r = Promise.all(f);
  } else if (typeof i == "string")
    r = Bd(a, i, l);
  else {
    const f = typeof i == "function" ? vi(a, i, l.custom) : i;
    r = Promise.all(fx(a, f, l));
  }
  return r.then(() => {
    a.notify("AnimationComplete", i);
  });
}
const $N = {
  test: (a) => a === "auto",
  parse: (a) => a
}, dx = (a) => (i) => i.test(a), hx = [js, tt, Hn, ia, bj, xj, $N], Gv = (a) => hx.find(dx(a));
function ZN(a) {
  return typeof a == "number" ? a === 0 : a !== null ? a === "none" || a === "0" || j1(a) : !0;
}
const KN = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function QN(a) {
  const [i, l] = a.slice(0, -1).split("(");
  if (i === "drop-shadow")
    return a;
  const [r] = l.match(vh) || [];
  if (!r)
    return a;
  const f = l.replace(r, "");
  let d = KN.has(i) ? 1 : 0;
  return r !== l && (d *= 100), i + "(" + d + f + ")";
}
const PN = /\b([a-z-]*)\(.*?\)/gu, Hd = {
  ...xn,
  getAnimatableNone: (a) => {
    const i = a.match(PN);
    return i ? i.map(QN).join(" ") : a;
  }
}, qd = {
  ...xn,
  getAnimatableNone: (a) => {
    const i = xn.parse(a);
    return xn.createTransformer(a)(i.map((r) => typeof r == "number" ? 0 : typeof r == "object" ? { ...r, alpha: 1 } : r));
  }
}, Xv = {
  ...js,
  transform: Math.round
}, JN = {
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
  scale: Ao,
  scaleX: Ao,
  scaleY: Ao,
  scaleZ: Ao,
  skew: ia,
  skewX: ia,
  skewY: ia,
  distance: tt,
  translateX: tt,
  translateY: tt,
  translateZ: tt,
  x: tt,
  y: tt,
  z: tt,
  perspective: tt,
  transformPerspective: tt,
  opacity: Ul,
  originX: Mv,
  originY: Mv,
  originZ: tt
}, Ko = {
  // Border props
  borderWidth: tt,
  borderTopWidth: tt,
  borderRightWidth: tt,
  borderBottomWidth: tt,
  borderLeftWidth: tt,
  borderRadius: tt,
  borderTopLeftRadius: tt,
  borderTopRightRadius: tt,
  borderBottomRightRadius: tt,
  borderBottomLeftRadius: tt,
  // Positioning props
  width: tt,
  maxWidth: tt,
  height: tt,
  maxHeight: tt,
  top: tt,
  right: tt,
  bottom: tt,
  left: tt,
  inset: tt,
  insetBlock: tt,
  insetBlockStart: tt,
  insetBlockEnd: tt,
  insetInline: tt,
  insetInlineStart: tt,
  insetInlineEnd: tt,
  // Spacing props
  padding: tt,
  paddingTop: tt,
  paddingRight: tt,
  paddingBottom: tt,
  paddingLeft: tt,
  paddingBlock: tt,
  paddingBlockStart: tt,
  paddingBlockEnd: tt,
  paddingInline: tt,
  paddingInlineStart: tt,
  paddingInlineEnd: tt,
  margin: tt,
  marginTop: tt,
  marginRight: tt,
  marginBottom: tt,
  marginLeft: tt,
  marginBlock: tt,
  marginBlockStart: tt,
  marginBlockEnd: tt,
  marginInline: tt,
  marginInlineStart: tt,
  marginInlineEnd: tt,
  // Typography
  fontSize: tt,
  // Misc
  backgroundPositionX: tt,
  backgroundPositionY: tt,
  ...JN,
  zIndex: Xv,
  // SVG
  fillOpacity: Ul,
  strokeOpacity: Ul,
  numOctaves: Xv
}, FN = {
  ...Ko,
  // Color props
  color: ne,
  backgroundColor: ne,
  outlineColor: ne,
  fill: ne,
  stroke: ne,
  // Border props
  borderColor: ne,
  borderTopColor: ne,
  borderRightColor: ne,
  borderBottomColor: ne,
  borderLeftColor: ne,
  filter: Hd,
  WebkitFilter: Hd,
  mask: qd,
  WebkitMask: qd
}, mx = (a) => FN[a], WN = /* @__PURE__ */ new Set([Hd, qd]);
function px(a, i) {
  let l = mx(a);
  return WN.has(l) || (l = xn), l.getAnimatableNone ? l.getAnimatableNone(i) : void 0;
}
const IN = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function t3(a, i, l) {
  let r = 0, f;
  for (; r < a.length && !f; ) {
    const d = a[r];
    typeof d == "string" && !IN.has(d) && bs(d).values.length && (f = a[r]), r++;
  }
  if (f && l)
    for (const d of i)
      a[d] = px(l, f);
}
class e3 extends Th {
  constructor(i, l, r, f, d) {
    super(i, l, r, f, d, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: i, element: l, name: r } = this;
    if (!l || !l.current)
      return;
    super.readKeyframes();
    for (let v = 0; v < i.length; v++) {
      let g = i[v];
      if (typeof g == "string" && (g = g.trim(), gh(g))) {
        const w = rx(g, l.current);
        w !== void 0 && (i[v] = w), v === i.length - 1 && (this.finalKeyframe = g);
      }
    }
    if (this.resolveNoneKeyframes(), !ox.has(r) || i.length !== 2)
      return;
    const [f, d] = i, h = Gv(f), m = Gv(d), y = _v(f), x = _v(d);
    if (y !== x && Va[r]) {
      this.needsMeasurement = !0;
      return;
    }
    if (h !== m)
      if (Uv(h) && Uv(m))
        for (let v = 0; v < i.length; v++) {
          const g = i[v];
          typeof g == "string" && (i[v] = parseFloat(g));
        }
      else Va[r] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: i, name: l } = this, r = [];
    for (let f = 0; f < i.length; f++)
      (i[f] === null || ZN(i[f])) && r.push(f);
    r.length && t3(i, r, l);
  }
  measureInitialState() {
    const { element: i, unresolvedKeyframes: l, name: r } = this;
    if (!i || !i.current)
      return;
    r === "height" && (this.suspendedScrollY = window.pageYOffset), this.measuredOrigin = Va[r](i.measureViewportBox(), window.getComputedStyle(i.current)), l[0] = this.measuredOrigin;
    const f = l[l.length - 1];
    f !== void 0 && i.getValue(r, f).jump(f, !1);
  }
  measureEndState() {
    const { element: i, name: l, unresolvedKeyframes: r } = this;
    if (!i || !i.current)
      return;
    const f = i.getValue(l);
    f && f.jump(this.measuredOrigin, !1);
    const d = r.length - 1, h = r[d];
    r[d] = Va[l](i.measureViewportBox(), window.getComputedStyle(i.current)), h !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = h), this.removedTransforms?.length && this.removedTransforms.forEach(([m, y]) => {
      i.getValue(m).set(y);
    }), this.resolveNoneKeyframes();
  }
}
const Mh = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
];
function gx(a, i, l) {
  if (a == null)
    return [];
  if (a instanceof EventTarget)
    return [a];
  if (typeof a == "string") {
    const f = document.querySelectorAll(a);
    return f ? Array.from(f) : [];
  }
  return Array.from(a).filter((r) => r != null);
}
const Yd = (a, i) => i && typeof a == "number" ? i.transform(a) : a;
function Dl(a) {
  return T1(a) && "offsetHeight" in a && !("ownerSVGElement" in a);
}
const { schedule: ws, cancel: vx } = /* @__PURE__ */ V1(queueMicrotask, !1), pn = {
  x: !1,
  y: !1
};
function yx() {
  return pn.x || pn.y;
}
function n3(a) {
  return a === "x" || a === "y" ? pn[a] ? null : (pn[a] = !0, () => {
    pn[a] = !1;
  }) : pn.x || pn.y ? null : (pn.x = pn.y = !0, () => {
    pn.x = pn.y = !1;
  });
}
function xx(a, i) {
  const l = gx(a), r = new AbortController(), f = {
    passive: !0,
    ...i,
    signal: r.signal
  };
  return [l, f, () => r.abort()];
}
function a3(a) {
  return !(a.pointerType === "touch" || yx());
}
function i3(a, i, l = {}) {
  const [r, f, d] = xx(a, l);
  return r.forEach((h) => {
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
    }, k = (C) => {
      if (!a3(C))
        return;
      y = !1;
      const V = i(h, C);
      typeof V == "function" && (x = V, h.addEventListener("pointerleave", A, f));
    };
    h.addEventListener("pointerenter", k, f), h.addEventListener("pointerdown", T, f);
  }), d;
}
const bx = (a, i) => i ? a === i ? !0 : bx(a, i.parentElement) : !1, Ch = (a) => a.pointerType === "mouse" ? typeof a.button != "number" || a.button <= 0 : a.isPrimary !== !1, s3 = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function l3(a) {
  return s3.has(a.tagName) || a.isContentEditable === !0;
}
const r3 = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function o3(a) {
  return r3.has(a.tagName) || a.isContentEditable === !0;
}
const Vo = /* @__PURE__ */ new WeakSet();
function $v(a) {
  return (i) => {
    i.key === "Enter" && a(i);
  };
}
function ld(a, i) {
  a.dispatchEvent(new PointerEvent("pointer" + i, { isPrimary: !0, bubbles: !0 }));
}
const c3 = (a, i) => {
  const l = a.currentTarget;
  if (!l)
    return;
  const r = $v(() => {
    if (Vo.has(l))
      return;
    ld(l, "down");
    const f = $v(() => {
      ld(l, "up");
    }), d = () => ld(l, "cancel");
    l.addEventListener("keyup", f, i), l.addEventListener("blur", d, i);
  });
  l.addEventListener("keydown", r, i), l.addEventListener("blur", () => l.removeEventListener("keydown", r), i);
};
function Zv(a) {
  return Ch(a) && !yx();
}
const Kv = /* @__PURE__ */ new WeakSet();
function u3(a, i, l = {}) {
  const [r, f, d] = xx(a, l), h = (m) => {
    const y = m.currentTarget;
    if (!Zv(m) || Kv.has(m))
      return;
    Vo.add(y), l.stopPropagation && Kv.add(m);
    const x = i(y, m), v = { ...f, capture: !0 }, g = (A, k) => {
      window.removeEventListener("pointerup", w, v), window.removeEventListener("pointercancel", T, v), Vo.has(y) && Vo.delete(y), Zv(A) && typeof x == "function" && x(A, { success: k });
    }, w = (A) => {
      g(A, y === window || y === document || l.useGlobalTarget || bx(y, A.target));
    }, T = (A) => {
      g(A, !1);
    };
    window.addEventListener("pointerup", w, v), window.addEventListener("pointercancel", T, v);
  };
  return r.forEach((m) => {
    (l.useGlobalTarget ? window : m).addEventListener("pointerdown", h, f), Dl(m) && (m.addEventListener("focus", (x) => c3(x, f)), !l3(m) && !m.hasAttribute("tabindex") && (m.tabIndex = 0));
  }), d;
}
function zh(a) {
  return T1(a) && "ownerSVGElement" in a;
}
const Lo = /* @__PURE__ */ new WeakMap();
let Uo;
const wx = (a, i, l) => (r, f) => f && f[0] ? f[0][a + "Size"] : zh(r) && "getBBox" in r ? r.getBBox()[i] : r[l], f3 = /* @__PURE__ */ wx("inline", "width", "offsetWidth"), d3 = /* @__PURE__ */ wx("block", "height", "offsetHeight");
function h3({ target: a, borderBoxSize: i }) {
  Lo.get(a)?.forEach((l) => {
    l(a, {
      get width() {
        return f3(a, i);
      },
      get height() {
        return d3(a, i);
      }
    });
  });
}
function m3(a) {
  a.forEach(h3);
}
function p3() {
  typeof ResizeObserver > "u" || (Uo = new ResizeObserver(m3));
}
function g3(a, i) {
  Uo || p3();
  const l = gx(a);
  return l.forEach((r) => {
    let f = Lo.get(r);
    f || (f = /* @__PURE__ */ new Set(), Lo.set(r, f)), f.add(i), Uo?.observe(r);
  }), () => {
    l.forEach((r) => {
      const f = Lo.get(r);
      f?.delete(i), f?.size || Uo?.unobserve(r);
    });
  };
}
const Bo = /* @__PURE__ */ new Set();
let ms;
function v3() {
  ms = () => {
    const a = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Bo.forEach((i) => i(a));
  }, window.addEventListener("resize", ms);
}
function y3(a) {
  return Bo.add(a), ms || v3(), () => {
    Bo.delete(a), !Bo.size && typeof ms == "function" && (window.removeEventListener("resize", ms), ms = void 0);
  };
}
function Gd(a, i) {
  return typeof a == "function" ? y3(a) : g3(a, i);
}
function Sx(a, i) {
  let l;
  const r = () => {
    const { currentTime: f } = i, h = (f === null ? 0 : f.value) / 100;
    l !== h && a(h), l = h;
  };
  return Nt.preUpdate(r, !0), () => an(r);
}
function x3(a) {
  return zh(a) && a.tagName === "svg";
}
function b3(...a) {
  const i = !Array.isArray(a[0]), l = i ? 0 : -1, r = a[0 + l], f = a[1 + l], d = a[2 + l], h = a[3 + l], m = wh(f, d, h);
  return i ? m(r) : m;
}
function w3(a, i, l = {}) {
  const r = a.get();
  let f = null, d = r, h;
  const m = typeof r == "string" ? r.replace(/[\d.-]/g, "") : void 0, y = () => {
    f && (f.stop(), f = null), a.animation = void 0;
  }, x = () => {
    const g = Qv(a.get()), w = Qv(d);
    if (g === w) {
      y();
      return;
    }
    const T = f ? f.getGeneratorVelocity() : a.getVelocity();
    y(), f = new Bl({
      keyframes: [g, w],
      velocity: T,
      // Default to spring if no type specified (matches useSpring behavior)
      type: "spring",
      restDelta: 1e-3,
      restSpeed: 0.01,
      ...l,
      onUpdate: h
    });
  }, v = () => {
    x(), a.animation = f ?? void 0, a.events.animationStart?.notify(), f?.then(() => {
      a.animation = void 0, a.events.animationComplete?.notify();
    });
  };
  if (a.attach((g, w) => {
    d = g, h = (T) => w(rd(T, m)), Nt.postRender(v);
  }, y), se(i)) {
    let g = l.skipInitialAnimation === !0;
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
function Qv(a) {
  return typeof a == "number" ? a : parseFloat(a);
}
const S3 = [...hx, ne, xn], T3 = (a) => S3.find(dx(a)), Pv = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), ps = () => ({
  x: Pv(),
  y: Pv()
}), Jv = () => ({ min: 0, max: 0 }), ie = () => ({
  x: Jv(),
  y: Jv()
}), j3 = /* @__PURE__ */ new WeakMap();
function lc(a) {
  return a !== null && typeof a == "object" && typeof a.start == "function";
}
function Hl(a) {
  return typeof a == "string" || Array.isArray(a);
}
const Oh = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Dh = ["initial", ...Oh];
function rc(a) {
  return lc(a.animate) || Dh.some((i) => Hl(a[i]));
}
function Tx(a) {
  return !!(rc(a) || a.variants);
}
function N3(a, i, l) {
  for (const r in i) {
    const f = i[r], d = l[r];
    if (se(f))
      a.addValue(r, f);
    else if (se(d))
      a.addValue(r, yn(f, { owner: a }));
    else if (d !== f)
      if (a.hasValue(r)) {
        const h = a.getValue(r);
        h.liveStyle === !0 ? h.jump(f) : h.hasAnimated || h.set(f);
      } else {
        const h = a.getStaticValue(r);
        a.addValue(r, yn(h !== void 0 ? h : f, { owner: a }));
      }
  }
  for (const r in l)
    i[r] === void 0 && a.removeValue(r);
  return i;
}
const Xd = { current: null }, jx = { current: !1 }, k3 = typeof window < "u";
function A3() {
  if (jx.current = !0, !!k3)
    if (window.matchMedia) {
      const a = window.matchMedia("(prefers-reduced-motion)"), i = () => Xd.current = a.matches;
      a.addEventListener("change", i), i();
    } else
      Xd.current = !1;
}
const Fv = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Qo = {};
function Nx(a) {
  Qo = a;
}
function E3() {
  return Qo;
}
class _3 {
  /**
   * This method takes React props and returns found MotionValues. For example, HTML
   * MotionValues will be found within the style prop, whereas for Three.js within attribute arrays.
   *
   * This isn't an abstract method as it needs calling in the constructor, but it is
   * intended to be one.
   */
  scrapeMotionValuesFromProps(i, l, r) {
    return {};
  }
  constructor({ parent: i, props: l, presenceContext: r, reducedMotionConfig: f, skipAnimations: d, blockInitialAnimation: h, visualState: m }, y = {}) {
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Th, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const T = je.now();
      this.renderScheduledAt < T && (this.renderScheduledAt = T, Nt.render(this.render, !1, !0));
    };
    const { latestValues: x, renderState: v } = m;
    this.latestValues = x, this.baseTarget = { ...x }, this.initialValues = l.initial ? { ...x } : {}, this.renderState = v, this.parent = i, this.props = l, this.presenceContext = r, this.depth = i ? i.depth + 1 : 0, this.reducedMotionConfig = f, this.skipAnimationsConfig = d, this.options = y, this.blockInitialAnimation = !!h, this.isControllingVariants = rc(l), this.isVariantNode = Tx(l), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(i && i.current);
    const { willChange: g, ...w } = this.scrapeMotionValuesFromProps(l, {}, this);
    for (const T in w) {
      const A = w[T];
      x[T] !== void 0 && se(A) && A.set(x[T]);
    }
  }
  mount(i) {
    if (this.hasBeenMounted)
      for (const l in this.initialValues)
        this.values.get(l)?.jump(this.initialValues[l]), this.latestValues[l] = this.initialValues[l];
    this.current = i, j3.set(i, this), this.projection && !this.projection.instance && this.projection.mount(i), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((l, r) => this.bindToMotionValue(r, l)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (jx.current || A3(), this.shouldReduceMotion = Xd.current), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), an(this.notifyUpdate), an(this.render), this.valueSubscriptions.forEach((i) => i()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
    for (const i in this.events)
      this.events[i].clear();
    for (const i in this.features) {
      const l = this.features[i];
      l && (l.unmount(), l.isMounted = !1);
    }
    this.current = null;
  }
  addChild(i) {
    this.children.add(i), this.enteringChildren ?? (this.enteringChildren = /* @__PURE__ */ new Set()), this.enteringChildren.add(i);
  }
  removeChild(i) {
    this.children.delete(i), this.enteringChildren && this.enteringChildren.delete(i);
  }
  bindToMotionValue(i, l) {
    if (this.valueSubscriptions.has(i) && this.valueSubscriptions.get(i)(), l.accelerate && ix.has(i) && this.current instanceof HTMLElement) {
      const { factory: h, keyframes: m, times: y, ease: x, duration: v } = l.accelerate, g = new nx({
        element: this.current,
        name: i,
        keyframes: m,
        times: y,
        ease: x,
        duration: /* @__PURE__ */ $e(v)
      }), w = h(g);
      this.valueSubscriptions.set(i, () => {
        w(), g.cancel();
      });
      return;
    }
    const r = ks.has(i);
    r && this.onBindTransform && this.onBindTransform();
    const f = l.on("change", (h) => {
      this.latestValues[i] = h, this.props.onUpdate && Nt.preRender(this.notifyUpdate), r && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
    });
    let d;
    typeof window < "u" && window.MotionCheckAppearSync && (d = window.MotionCheckAppearSync(this, i, l)), this.valueSubscriptions.set(i, () => {
      f(), d && d();
    });
  }
  sortNodePosition(i) {
    return !this.current || !this.sortInstanceNodePosition || this.type !== i.type ? 0 : this.sortInstanceNodePosition(this.current, i.current);
  }
  updateFeatures() {
    let i = "animation";
    for (i in Qo) {
      const l = Qo[i];
      if (!l)
        continue;
      const { isEnabled: r, Feature: f } = l;
      if (!this.features[i] && f && r(this.props) && (this.features[i] = new f(this)), this.features[i]) {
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : ie();
  }
  getStaticValue(i) {
    return this.latestValues[i];
  }
  setStaticValue(i, l) {
    this.latestValues[i] = l;
  }
  /**
   * Update the provided props. Ensure any newly-added motion values are
   * added to our map, old ones removed, and listeners updated.
   */
  update(i, l) {
    (i.transformTemplate || this.props.transformTemplate) && this.scheduleRender(), this.prevProps = this.props, this.props = i, this.prevPresenceContext = this.presenceContext, this.presenceContext = l;
    for (let r = 0; r < Fv.length; r++) {
      const f = Fv[r];
      this.propEventSubscriptions[f] && (this.propEventSubscriptions[f](), delete this.propEventSubscriptions[f]);
      const d = "on" + f, h = i[d];
      h && (this.propEventSubscriptions[f] = this.on(f, h));
    }
    this.prevMotionValues = N3(this, this.scrapeMotionValuesFromProps(i, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    const l = this.getClosestVariantNode();
    if (l)
      return l.variantChildren && l.variantChildren.add(i), () => l.variantChildren.delete(i);
  }
  /**
   * Add a motion value and bind it to this visual element.
   */
  addValue(i, l) {
    const r = this.values.get(i);
    l !== r && (r && this.removeValue(i), this.bindToMotionValue(i, l), this.values.set(i, l), this.latestValues[i] = l.get());
  }
  /**
   * Remove a motion value and unbind any active subscriptions.
   */
  removeValue(i) {
    this.values.delete(i);
    const l = this.valueSubscriptions.get(i);
    l && (l(), this.valueSubscriptions.delete(i)), delete this.latestValues[i], this.removeValueFromRenderState(i, this.renderState);
  }
  /**
   * Check whether we have a motion value for this key
   */
  hasValue(i) {
    return this.values.has(i);
  }
  getValue(i, l) {
    if (this.props.values && this.props.values[i])
      return this.props.values[i];
    let r = this.values.get(i);
    return r === void 0 && l !== void 0 && (r = yn(l === null ? void 0 : l, { owner: this }), this.addValue(i, r)), r;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(i, l) {
    let r = this.latestValues[i] !== void 0 || !this.current ? this.latestValues[i] : this.getBaseTargetFromProps(this.props, i) ?? this.readValueFromInstance(this.current, i, this.options);
    return r != null && (typeof r == "string" && (S1(r) || j1(r)) ? r = parseFloat(r) : !T3(r) && xn.test(l) && (r = px(i, l)), this.setBaseTarget(i, se(r) ? r.get() : r)), se(r) ? r.get() : r;
  }
  /**
   * Set the base target to later animate back to. This is currently
   * only hydrated on creation and when we first read a value.
   */
  setBaseTarget(i, l) {
    this.baseTarget[i] = l;
  }
  /**
   * Find the base target for a value thats been removed from all animation
   * props.
   */
  getBaseTarget(i) {
    const { initial: l } = this.props;
    let r;
    if (typeof l == "string" || typeof l == "object") {
      const d = Eh(this.props, l, this.presenceContext?.custom);
      d && (r = d[i]);
    }
    if (l && r !== void 0)
      return r;
    const f = this.getBaseTargetFromProps(this.props, i);
    return f !== void 0 && !se(f) ? f : this.initialValues[i] !== void 0 && r === void 0 ? void 0 : this.baseTarget[i];
  }
  on(i, l) {
    return this.events[i] || (this.events[i] = new dh()), this.events[i].add(l);
  }
  notify(i, ...l) {
    this.events[i] && this.events[i].notify(...l);
  }
  scheduleRenderMicrotask() {
    ws.render(this.render);
  }
}
class kx extends _3 {
  constructor() {
    super(...arguments), this.KeyframeResolver = e3;
  }
  sortInstanceNodePosition(i, l) {
    return i.compareDocumentPosition(l) & 2 ? 1 : -1;
  }
  getBaseTargetFromProps(i, l) {
    const r = i.style;
    return r ? r[l] : void 0;
  }
  removeValueFromRenderState(i, { vars: l, style: r }) {
    delete l[i], delete r[i];
  }
  handleChildMotionValue() {
    this.childSubscription && (this.childSubscription(), delete this.childSubscription);
    const { children: i } = this.props;
    se(i) && (this.childSubscription = i.on("change", (l) => {
      this.current && (this.current.textContent = `${l}`);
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
function Ax({ top: a, left: i, right: l, bottom: r }) {
  return {
    x: { min: i, max: l },
    y: { min: a, max: r }
  };
}
function M3({ x: a, y: i }) {
  return { top: i.min, right: a.max, bottom: i.max, left: a.min };
}
function C3(a, i) {
  if (!i)
    return a;
  const l = i({ x: a.left, y: a.top }), r = i({ x: a.right, y: a.bottom });
  return {
    top: l.y,
    left: l.x,
    bottom: r.y,
    right: r.x
  };
}
function od(a) {
  return a === void 0 || a === 1;
}
function $d({ scale: a, scaleX: i, scaleY: l }) {
  return !od(a) || !od(i) || !od(l);
}
function hi(a) {
  return $d(a) || Ex(a) || a.z || a.rotate || a.rotateX || a.rotateY || a.skewX || a.skewY;
}
function Ex(a) {
  return Wv(a.x) || Wv(a.y);
}
function Wv(a) {
  return a && a !== "0%";
}
function Po(a, i, l) {
  const r = a - l, f = i * r;
  return l + f;
}
function Iv(a, i, l, r, f) {
  return f !== void 0 && (a = Po(a, f, r)), Po(a, l, r) + i;
}
function Zd(a, i = 0, l = 1, r, f) {
  a.min = Iv(a.min, i, l, r, f), a.max = Iv(a.max, i, l, r, f);
}
function _x(a, { x: i, y: l }) {
  Zd(a.x, i.translate, i.scale, i.originPoint), Zd(a.y, l.translate, l.scale, l.originPoint);
}
const ty = 0.999999999999, ey = 1.0000000000001;
function z3(a, i, l, r = !1) {
  const f = l.length;
  if (!f)
    return;
  i.x = i.y = 1;
  let d, h;
  for (let m = 0; m < f; m++) {
    d = l[m], h = d.projectionDelta;
    const { visualElement: y } = d.options;
    y && y.props.style && y.props.style.display === "contents" || (r && d.options.layoutScroll && d.scroll && d !== d.root && (Bn(a.x, -d.scroll.offset.x), Bn(a.y, -d.scroll.offset.y)), h && (i.x *= h.x.scale, i.y *= h.y.scale, _x(a, h)), r && hi(d.latestValues) && Ho(a, d.latestValues, d.layout?.layoutBox));
  }
  i.x < ey && i.x > ty && (i.x = 1), i.y < ey && i.y > ty && (i.y = 1);
}
function Bn(a, i) {
  a.min += i, a.max += i;
}
function ny(a, i, l, r, f = 0.5) {
  const d = Bt(a.min, a.max, f);
  Zd(a, i, l, d, r);
}
function ay(a, i) {
  return typeof a == "string" ? parseFloat(a) / 100 * (i.max - i.min) : a;
}
function Ho(a, i, l) {
  const r = l ?? a;
  ny(a.x, ay(i.x, r.x), i.scaleX, i.scale, i.originX), ny(a.y, ay(i.y, r.y), i.scaleY, i.scale, i.originY);
}
function Mx(a, i) {
  return Ax(C3(a.getBoundingClientRect(), i));
}
function O3(a, i, l) {
  const r = Mx(a, l), { scroll: f } = i;
  return f && (Bn(r.x, f.offset.x), Bn(r.y, f.offset.y)), r;
}
const D3 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, R3 = Ns.length;
function V3(a, i, l) {
  let r = "", f = !0;
  for (let h = 0; h < R3; h++) {
    const m = Ns[h], y = a[m];
    if (y === void 0)
      continue;
    let x = !0;
    if (typeof y == "number")
      x = y === (m.startsWith("scale") ? 1 : 0);
    else {
      const v = parseFloat(y);
      x = m.startsWith("scale") ? v === 1 : v === 0;
    }
    if (!x || l) {
      const v = Yd(y, Ko[m]);
      if (!x) {
        f = !1;
        const g = D3[m] || m;
        r += `${g}(${v}) `;
      }
      l && (i[m] = v);
    }
  }
  const d = a.pathRotation;
  return d && (f = !1, r += `rotate(${Yd(d, Ko.pathRotation)}) `), r = r.trim(), l ? r = l(i, f ? "" : r) : f && (r = "none"), r;
}
function Rh(a, i, l) {
  const { style: r, vars: f, transformOrigin: d } = a;
  let h = !1, m = !1;
  for (const y in i) {
    const x = i[y];
    if (ks.has(y)) {
      h = !0;
      continue;
    } else if (U1(y)) {
      f[y] = x;
      continue;
    } else {
      const v = Yd(x, Ko[y]);
      y.startsWith("origin") ? (m = !0, d[y] = v) : r[y] = v;
    }
  }
  if (i.transform || (h || l ? r.transform = V3(i, a.transform, l) : r.transform && (r.transform = "none")), m) {
    const { originX: y = "50%", originY: x = "50%", originZ: v = 0 } = d;
    r.transformOrigin = `${y} ${x} ${v}`;
  }
}
function Cx(a, { style: i, vars: l }, r, f) {
  const d = a.style;
  let h;
  for (h in i)
    d[h] = i[h];
  f?.applyProjectionStyles(d, r);
  for (h in l)
    d.setProperty(h, l[h]);
}
function iy(a, i) {
  return i.max === i.min ? 0 : a / (i.max - i.min) * 100;
}
const kl = {
  correct: (a, i) => {
    if (!i.target)
      return a;
    if (typeof a == "string")
      if (tt.test(a))
        a = parseFloat(a);
      else
        return a;
    const l = iy(a, i.target.x), r = iy(a, i.target.y);
    return `${l}% ${r}%`;
  }
}, L3 = {
  correct: (a, { treeScale: i, projectionDelta: l }) => {
    const r = a, f = xn.parse(a);
    if (f.length > 5)
      return r;
    const d = xn.createTransformer(a), h = typeof f[0] != "number" ? 1 : 0, m = l.x.scale * i.x, y = l.y.scale * i.y;
    f[0 + h] /= m, f[1 + h] /= y;
    const x = Bt(m, y, 0.5);
    return typeof f[2 + h] == "number" && (f[2 + h] /= x), typeof f[3 + h] == "number" && (f[3 + h] /= x), d(f);
  }
}, Kd = {
  borderRadius: {
    ...kl,
    applyTo: [...Mh]
  },
  borderTopLeftRadius: kl,
  borderTopRightRadius: kl,
  borderBottomLeftRadius: kl,
  borderBottomRightRadius: kl,
  boxShadow: L3
};
function zx(a, { layout: i, layoutId: l }) {
  return ks.has(a) || a.startsWith("origin") || (i || l !== void 0) && (!!Kd[a] || a === "opacity");
}
function Vh(a, i, l) {
  const r = a.style, f = i?.style, d = {};
  if (!r)
    return d;
  for (const h in r)
    (se(r[h]) || f && se(f[h]) || zx(h, a) || l?.getValue(h)?.liveStyle !== void 0) && (d[h] = r[h]);
  return d;
}
function U3(a) {
  return window.getComputedStyle(a);
}
class B3 extends kx {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Cx;
  }
  mount(i) {
    ic(!!i.style), super.mount(i);
  }
  readValueFromInstance(i, l) {
    if (ks.has(l))
      return this.projection?.isProjecting ? Cd(l) : iN(i, l);
    {
      const r = U3(i), f = (U1(l) ? r.getPropertyValue(l) : r[l]) || 0;
      return typeof f == "string" ? f.trim() : f;
    }
  }
  measureInstanceViewportBox(i, { transformPagePoint: l }) {
    return Mx(i, l);
  }
  build(i, l, r) {
    Rh(i, l, r.transformTemplate);
  }
  scrapeMotionValuesFromProps(i, l, r) {
    return Vh(i, l, r);
  }
}
const H3 = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, q3 = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Y3(a, i, l = 1, r = 0, f = !0) {
  a.pathLength = 1;
  const d = f ? H3 : q3;
  a[d.offset] = `${-r}`, a[d.array] = `${i} ${l}`;
}
const G3 = [
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Ox(a, {
  attrX: i,
  attrY: l,
  attrScale: r,
  pathLength: f,
  pathSpacing: d = 1,
  pathOffset: h = 0,
  // This is object creation, which we try to avoid per-frame.
  ...m
}, y, x, v) {
  if (Rh(a, m, x), y) {
    a.style.viewBox && (a.attrs.viewBox = a.style.viewBox);
    return;
  }
  a.attrs = a.style, a.style = {};
  const { attrs: g, style: w } = a;
  g.transform && (w.transform = g.transform, delete g.transform), (w.transform || g.transformOrigin) && (w.transformOrigin = g.transformOrigin ?? "50% 50%", delete g.transformOrigin), w.transform && (w.transformBox = v?.transformBox ?? "fill-box", delete g.transformBox);
  for (const T of G3)
    g[T] !== void 0 && (w[T] = g[T], delete g[T]);
  i !== void 0 && (g.x = i), l !== void 0 && (g.y = l), r !== void 0 && (g.scale = r), f !== void 0 && Y3(g, f, d, h, !1);
}
const Dx = /* @__PURE__ */ new Set([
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
]), Rx = (a) => typeof a == "string" && a.toLowerCase() === "svg";
function X3(a, i, l, r) {
  Cx(a, i, void 0, r);
  for (const f in i.attrs)
    a.setAttribute(Dx.has(f) ? f : _h(f), i.attrs[f]);
}
function Vx(a, i, l) {
  const r = Vh(a, i, l);
  for (const f in a)
    if (se(a[f]) || se(i[f])) {
      const d = Ns.indexOf(f) !== -1 ? "attr" + f.charAt(0).toUpperCase() + f.substring(1) : f;
      r[d] = a[f];
    }
  return r;
}
class $3 extends kx {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = ie;
  }
  getBaseTargetFromProps(i, l) {
    return i[l];
  }
  readValueFromInstance(i, l) {
    if (ks.has(l)) {
      const r = mx(l);
      return r && r.default || 0;
    }
    return l = Dx.has(l) ? l : _h(l), i.getAttribute(l);
  }
  scrapeMotionValuesFromProps(i, l, r) {
    return Vx(i, l, r);
  }
  build(i, l, r) {
    Ox(i, l, this.isSVGTag, r.transformTemplate, r.style);
  }
  renderInstance(i, l, r, f) {
    X3(i, l, r, f);
  }
  mount(i) {
    this.isSVGTag = Rx(i.tagName), super.mount(i);
  }
}
const Z3 = Dh.length;
function Lx(a) {
  if (!a)
    return;
  if (!a.isControllingVariants) {
    const l = a.parent ? Lx(a.parent) || {} : {};
    return a.props.initial !== void 0 && (l.initial = a.props.initial), l;
  }
  const i = {};
  for (let l = 0; l < Z3; l++) {
    const r = Dh[l], f = a.props[r];
    (Hl(f) || f === !1) && (i[r] = f);
  }
  return i;
}
function Ux(a, i) {
  if (!Array.isArray(i))
    return !1;
  const l = i.length;
  if (l !== a.length)
    return !1;
  for (let r = 0; r < l; r++)
    if (i[r] !== a[r])
      return !1;
  return !0;
}
const K3 = [...Oh].reverse(), Q3 = Oh.length;
function P3(a) {
  return (i) => Promise.all(i.map(({ animation: l, options: r }) => XN(a, l, r)));
}
function J3(a) {
  let i = P3(a), l = sy(), r = !0, f = !1;
  const d = (x) => (v, g) => {
    const w = vi(a, g, x === "exit" ? a.presenceContext?.custom : void 0);
    if (w) {
      const { transition: T, transitionEnd: A, ...k } = w;
      v = { ...v, ...k, ...A };
    }
    return v;
  };
  function h(x) {
    i = x(a);
  }
  function m(x) {
    const { props: v } = a, g = Lx(a.parent) || {}, w = [], T = /* @__PURE__ */ new Set();
    let A = {}, k = 1 / 0;
    for (let V = 0; V < Q3; V++) {
      const q = K3[V], L = l[q], H = v[q] !== void 0 ? v[q] : g[q], K = Hl(H), Y = q === x ? L.isActive : null;
      Y === !1 && (k = V);
      let Q = H === g[q] && H !== v[q] && K;
      if (Q && (r || f) && a.manuallyAnimateOnMount && (Q = !1), L.protectedKeys = { ...A }, // If it isn't active and hasn't *just* been set as inactive
      !L.isActive && Y === null || // If we didn't and don't have any defined prop for this animation type
      !H && !L.prevProp || // Or if the prop doesn't define an animation
      lc(H) || typeof H == "boolean")
        continue;
      if (q === "exit" && L.isActive && Y !== !0) {
        L.prevResolvedValues && (A = {
          ...A,
          ...L.prevResolvedValues
        });
        continue;
      }
      const G = F3(L.prevProp, H);
      let at = G || // If we're making this variant active, we want to always make it active
      q === x && L.isActive && !Q && K || // If we removed a higher-priority variant (i is in reverse order)
      V > k && K, P = !1;
      const rt = Array.isArray(H) ? H : [H];
      let Z = rt.reduce(d(q), {});
      Y === !1 && (Z = {});
      const { prevResolvedValues: Lt = {} } = L, Gt = {
        ...Lt,
        ...Z
      }, Ct = (W) => {
        at = !0, T.has(W) && (P = !0, T.delete(W)), L.needsAnimating[W] = !0;
        const mt = a.getValue(W);
        mt && (mt.liveStyle = !1);
      };
      for (const W in Gt) {
        const mt = Z[W], yt = Lt[W];
        if (A.hasOwnProperty(W))
          continue;
        let Ft = !1;
        Ld(mt) && Ld(yt) ? Ft = !Ux(mt, yt) || G : Ft = mt !== yt, Ft ? mt != null ? Ct(W) : T.add(W) : mt !== void 0 && T.has(W) ? Ct(W) : L.protectedKeys[W] = !0;
      }
      L.prevProp = H, L.prevResolvedValues = Z, L.isActive && (A = { ...A, ...Z }), (r || f) && a.blockInitialAnimation && (at = !1);
      const X = Q && G;
      at && (!X || P) && w.push(...rt.map((W) => {
        const mt = { type: q };
        if (typeof W == "string" && (r || f) && !X && a.manuallyAnimateOnMount && a.parent) {
          const { parent: yt } = a, Ft = vi(yt, W);
          if (yt.enteringChildren && Ft) {
            const { delayChildren: Oe } = Ft.transition || {};
            mt.delay = sx(yt.enteringChildren, a, Oe);
          }
        }
        return {
          animation: W,
          options: mt
        };
      }));
    }
    if (T.size) {
      const V = {};
      if (typeof v.initial != "boolean") {
        const q = vi(a, Array.isArray(v.initial) ? v.initial[0] : v.initial);
        q && q.transition && (V.transition = q.transition);
      }
      T.forEach((q) => {
        const L = a.getBaseTarget(q), H = a.getValue(q);
        H && (H.liveStyle = !0), V[q] = L ?? null;
      }), w.push({ animation: V });
    }
    let C = !!w.length;
    return r && (v.initial === !1 || v.initial === v.animate) && !a.manuallyAnimateOnMount && (C = !1), r = !1, f = !1, C ? i(w) : Promise.resolve();
  }
  function y(x, v) {
    if (l[x].isActive === v)
      return Promise.resolve();
    a.variantChildren?.forEach((w) => w.animationState?.setActive(x, v)), l[x].isActive = v;
    const g = m(x);
    for (const w in l)
      l[w].protectedKeys = {};
    return g;
  }
  return {
    animateChanges: m,
    setActive: y,
    setAnimateFunction: h,
    getState: () => l,
    reset: () => {
      l = sy(), f = !0;
    }
  };
}
function F3(a, i) {
  return typeof i == "string" ? i !== a : Array.isArray(i) ? !Ux(i, a) : !1;
}
function di(a = !1) {
  return {
    isActive: a,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function sy() {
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
function Qd(a, i) {
  a.min = i.min, a.max = i.max;
}
function hn(a, i) {
  Qd(a.x, i.x), Qd(a.y, i.y);
}
function ly(a, i) {
  a.translate = i.translate, a.scale = i.scale, a.originPoint = i.originPoint, a.origin = i.origin;
}
const Bx = 1e-4, W3 = 1 - Bx, I3 = 1 + Bx, Hx = 0.01, t5 = 0 - Hx, e5 = 0 + Hx;
function Ne(a) {
  return a.max - a.min;
}
function n5(a, i, l) {
  return Math.abs(a - i) <= l;
}
function ry(a, i, l, r = 0.5) {
  a.origin = r, a.originPoint = Bt(i.min, i.max, a.origin), a.scale = Ne(l) / Ne(i), a.translate = Bt(l.min, l.max, a.origin) - a.originPoint, (a.scale >= W3 && a.scale <= I3 || isNaN(a.scale)) && (a.scale = 1), (a.translate >= t5 && a.translate <= e5 || isNaN(a.translate)) && (a.translate = 0);
}
function Rl(a, i, l, r) {
  ry(a.x, i.x, l.x, r ? r.originX : void 0), ry(a.y, i.y, l.y, r ? r.originY : void 0);
}
function oy(a, i, l, r = 0) {
  const f = r ? Bt(l.min, l.max, r) : l.min;
  a.min = f + i.min, a.max = a.min + Ne(i);
}
function a5(a, i, l, r) {
  oy(a.x, i.x, l.x, r?.x), oy(a.y, i.y, l.y, r?.y);
}
function cy(a, i, l, r = 0) {
  const f = r ? Bt(l.min, l.max, r) : l.min;
  a.min = i.min - f, a.max = a.min + Ne(i);
}
function Jo(a, i, l, r) {
  cy(a.x, i.x, l.x, r?.x), cy(a.y, i.y, l.y, r?.y);
}
function uy(a, i, l, r, f) {
  return a -= i, a = Po(a, 1 / l, r), f !== void 0 && (a = Po(a, 1 / f, r)), a;
}
function i5(a, i = 0, l = 1, r = 0.5, f, d = a, h = a) {
  if (Hn.test(i) && (i = parseFloat(i), i = Bt(h.min, h.max, i / 100) - h.min), typeof i != "number")
    return;
  let m = Bt(d.min, d.max, r);
  a === d && (m -= i), a.min = uy(a.min, i, l, m, f), a.max = uy(a.max, i, l, m, f);
}
function fy(a, i, [l, r, f], d, h) {
  i5(a, i[l], i[r], i[f], i.scale, d, h);
}
const s5 = ["x", "scaleX", "originX"], l5 = ["y", "scaleY", "originY"];
function dy(a, i, l, r) {
  fy(a.x, i, s5, l ? l.x : void 0, r ? r.x : void 0), fy(a.y, i, l5, l ? l.y : void 0, r ? r.y : void 0);
}
function hy(a) {
  return a.translate === 0 && a.scale === 1;
}
function qx(a) {
  return hy(a.x) && hy(a.y);
}
function my(a, i) {
  return a.min === i.min && a.max === i.max;
}
function r5(a, i) {
  return my(a.x, i.x) && my(a.y, i.y);
}
function py(a, i) {
  return Math.round(a.min) === Math.round(i.min) && Math.round(a.max) === Math.round(i.max);
}
function Yx(a, i) {
  return py(a.x, i.x) && py(a.y, i.y);
}
function gy(a) {
  return Ne(a.x) / Ne(a.y);
}
function vy(a, i) {
  return a.translate === i.translate && a.scale === i.scale && a.originPoint === i.originPoint;
}
function Un(a) {
  return [a("x"), a("y")];
}
function o5(a, i, l) {
  let r = "";
  const f = a.x.translate / i.x, d = a.y.translate / i.y, h = l?.z || 0;
  if ((f || d || h) && (r = `translate3d(${f}px, ${d}px, ${h}px) `), (i.x !== 1 || i.y !== 1) && (r += `scale(${1 / i.x}, ${1 / i.y}) `), l) {
    const { transformPerspective: x, rotate: v, pathRotation: g, rotateX: w, rotateY: T, skewX: A, skewY: k } = l;
    x && (r = `perspective(${x}px) ${r}`), v && (r += `rotate(${v}deg) `), g && (r += `rotate(${g}deg) `), w && (r += `rotateX(${w}deg) `), T && (r += `rotateY(${T}deg) `), A && (r += `skewX(${A}deg) `), k && (r += `skewY(${k}deg) `);
  }
  const m = a.x.scale * i.x, y = a.y.scale * i.y;
  return (m !== 1 || y !== 1) && (r += `scale(${m}, ${y})`), r || "none";
}
const c5 = Mh.length, yy = (a) => typeof a == "string" ? parseFloat(a) : a, xy = (a) => typeof a == "number" || tt.test(a);
function u5(a, i, l, r, f, d) {
  f ? (a.opacity = Bt(0, l.opacity ?? 1, f5(r)), a.opacityExit = Bt(i.opacity ?? 1, 0, d5(r))) : d && (a.opacity = Bt(i.opacity ?? 1, l.opacity ?? 1, r));
  for (let h = 0; h < c5; h++) {
    const m = Mh[h];
    let y = by(i, m), x = by(l, m);
    if (y === void 0 && x === void 0)
      continue;
    y || (y = 0), x || (x = 0), y === 0 || x === 0 || xy(y) === xy(x) ? (a[m] = Math.max(Bt(yy(y), yy(x), r), 0), (Hn.test(x) || Hn.test(y)) && (a[m] += "%")) : a[m] = x;
  }
  (i.rotate || l.rotate) && (a.rotate = Bt(i.rotate || 0, l.rotate || 0, r));
}
function by(a, i) {
  return a[i] !== void 0 ? a[i] : a.borderRadius;
}
const f5 = /* @__PURE__ */ Gx(0, 0.5, z1), d5 = /* @__PURE__ */ Gx(0.5, 0.95, ze);
function Gx(a, i, l) {
  return (r) => r < a ? 0 : r > i ? 1 : l(/* @__PURE__ */ xs(a, i, r));
}
function h5(a, i, l) {
  const r = se(a) ? a : yn(a);
  return r.start(Ah("", r, i, l)), r.animation;
}
function ql(a, i, l, r = { passive: !0 }) {
  return a.addEventListener(i, l, r), () => a.removeEventListener(i, l, r);
}
const m5 = (a, i) => a.depth - i.depth;
class p5 {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(i) {
    fh(this.children, i), this.isDirty = !0;
  }
  remove(i) {
    Go(this.children, i), this.isDirty = !0;
  }
  forEach(i) {
    this.isDirty && this.children.sort(m5), this.isDirty = !1, this.children.forEach(i);
  }
}
function g5(a, i) {
  const l = je.now(), r = ({ timestamp: f }) => {
    const d = f - l;
    d >= i && (an(r), a(d - i));
  };
  return Nt.setup(r, !0), () => an(r);
}
function qo(a) {
  return se(a) ? a.get() : a;
}
class v5 {
  constructor() {
    this.members = [];
  }
  add(i) {
    fh(this.members, i);
    for (let l = this.members.length - 1; l >= 0; l--) {
      const r = this.members[l];
      if (r === i || r === this.lead || r === this.prevLead)
        continue;
      const f = r.instance;
      (!f || f.isConnected === !1) && !r.snapshot && (Go(this.members, r), r.unmount());
    }
    i.scheduleRender();
  }
  remove(i) {
    if (Go(this.members, i), i === this.prevLead && (this.prevLead = void 0), i === this.lead) {
      const l = this.members[this.members.length - 1];
      l && this.promote(l);
    }
  }
  relegate(i) {
    for (let l = this.members.indexOf(i) - 1; l >= 0; l--) {
      const r = this.members[l];
      if (r.isPresent !== !1 && r.instance?.isConnected !== !1)
        return this.promote(r), !0;
    }
    return !1;
  }
  promote(i, l) {
    const r = this.lead;
    if (i !== r && (this.prevLead = r, this.lead = i, i.show(), r)) {
      r.updateSnapshot(), i.scheduleRender();
      const { layoutDependency: f } = r.options, { layoutDependency: d } = i.options;
      (f === void 0 || f !== d) && (i.resumeFrom = r, l && (r.preserveOpacity = !0), r.snapshot && (i.snapshot = r.snapshot, i.snapshot.latestValues = r.animationValues || r.latestValues), i.root?.isUpdating && (i.isLayoutDirty = !0)), i.options.crossfade === !1 && r.hide();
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
const Yo = {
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
}, cd = ["", "X", "Y", "Z"], y5 = 1e3;
let x5 = 0;
function ud(a, i, l, r) {
  const { latestValues: f } = i;
  f[a] && (l[a] = f[a], i.setStaticValue(a, 0), r && (r[a] = 0));
}
function Xx(a) {
  if (a.hasCheckedOptimisedAppear = !0, a.root === a)
    return;
  const { visualElement: i } = a.options;
  if (!i)
    return;
  const l = ux(i);
  if (window.MotionHasOptimisedAnimation(l, "transform")) {
    const { layout: f, layoutId: d } = a.options;
    window.MotionCancelOptimisedAnimation(l, "transform", Nt, !(f || d));
  }
  const { parent: r } = a;
  r && !r.hasCheckedOptimisedAppear && Xx(r);
}
function $x({ attachResizeListener: a, defaultParent: i, measureScroll: l, checkIsScrollRoot: r, resetTransform: f }) {
  return class {
    constructor(h = {}, m = i?.()) {
      this.id = x5++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(S5), this.nodes.forEach(E5), this.nodes.forEach(_5), this.nodes.forEach(T5);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = h, this.root = m ? m.root || m : this, this.path = m ? [...m.path, m] : [], this.parent = m, this.depth = m ? m.depth + 1 : 0;
      for (let y = 0; y < this.path.length; y++)
        this.path[y].shouldResetTransform = !0;
      this.root === this && (this.nodes = new p5());
    }
    addEventListener(h, m) {
      return this.eventHandlers.has(h) || this.eventHandlers.set(h, new dh()), this.eventHandlers.get(h).add(m);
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
      this.isSVG = zh(h) && !x3(h), this.instance = h;
      const { layoutId: m, layout: y, visualElement: x } = this.options;
      if (x && !x.current && x.mount(h), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (y || m) && (this.isLayoutDirty = !0), a) {
        let v, g = 0;
        const w = () => this.root.updateBlockedByResize = !1;
        Nt.read(() => {
          g = window.innerWidth;
        }), a(h, () => {
          const T = window.innerWidth;
          T !== g && (g = T, this.root.updateBlockedByResize = !0, v && v(), v = g5(w, 250), Yo.hasAnimatedSinceResize && (Yo.hasAnimatedSinceResize = !1, this.nodes.forEach(Ty)));
        });
      }
      m && this.root.registerSharedNode(m, this), this.options.animate !== !1 && x && (m || y) && this.addEventListener("didUpdate", ({ delta: v, hasLayoutChanged: g, hasRelativeLayoutChanged: w, layout: T }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const A = this.options.transition || x.getDefaultTransition() || D5, { onLayoutAnimationStart: k, onLayoutAnimationComplete: C } = x.getProps(), V = !this.targetLayout || !Yx(this.targetLayout, T), q = !g && w;
        if (this.options.layoutRoot || this.resumeFrom || q || g && (V || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const L = {
            ...kh(A, "layout"),
            onPlay: k,
            onComplete: C
          };
          (x.shouldReduceMotion || this.options.layoutRoot) && (L.delay = 0, L.type = !1), this.startAnimation(L), this.setAnimationOrigin(v, q, L.path);
        } else
          g || Ty(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = T;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const h = this.getStack();
      h && h.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), an(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(M5), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Xx(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), y && this.nodes.forEach(N5), this.nodes.forEach(wy);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Sy);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(k5), this.nodes.forEach(A5), this.nodes.forEach(b5), this.nodes.forEach(w5)) : this.nodes.forEach(Sy), this.clearAllSnapshots();
      const m = je.now();
      ue.delta = Sn(0, 1e3 / 60, m - ue.timestamp), ue.timestamp = m, ue.isProcessing = !0, td.update.process(ue), td.preRender.process(ue), td.render.process(ue), ue.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, ws.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(j5), this.sharedNodes.forEach(C5);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, Nt.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      Nt.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !Ne(this.snapshot.measuredBox.x) && !Ne(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let y = 0; y < this.path.length; y++)
          this.path[y].updateScroll();
      const h = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = ie()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
      const { visualElement: m } = this.options;
      m && m.notify("LayoutMeasure", this.layout.layoutBox, h ? h.layoutBox : void 0);
    }
    updateScroll(h = "measure") {
      let m = !!(this.options.layoutScroll && this.instance);
      if (this.scroll && this.scroll.animationId === this.root.animationId && this.scroll.phase === h && (m = !1), m && this.instance) {
        const y = r(this.instance);
        this.scroll = {
          animationId: this.root.animationId,
          phase: h,
          isRoot: y,
          offset: l(this.instance),
          wasRoot: this.scroll ? this.scroll.isRoot : y
        };
      }
    }
    resetTransform() {
      if (!f)
        return;
      const h = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, m = this.projectionDelta && !qx(this.projectionDelta), y = this.getTransformTemplate(), x = y ? y(this.latestValues, "") : void 0, v = x !== this.prevTransformTemplateValue;
      h && this.instance && (m || hi(this.latestValues) || v) && (f(this.instance, x), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(h = !0) {
      const m = this.measurePageBox();
      let y = this.removeElementScroll(m);
      return h && (y = this.removeTransform(y)), R5(y), {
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
        return ie();
      const m = h.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(V5))) {
        const { scroll: x } = this.root;
        x && (Bn(m.x, x.offset.x), Bn(m.y, x.offset.y));
      }
      return m;
    }
    removeElementScroll(h) {
      const m = ie();
      if (hn(m, h), this.scroll?.wasRoot)
        return m;
      for (let y = 0; y < this.path.length; y++) {
        const x = this.path[y], { scroll: v, options: g } = x;
        x !== this.root && v && g.layoutScroll && (v.wasRoot && hn(m, h), Bn(m.x, v.offset.x), Bn(m.y, v.offset.y));
      }
      return m;
    }
    applyTransform(h, m = !1, y) {
      const x = y || ie();
      hn(x, h);
      for (let v = 0; v < this.path.length; v++) {
        const g = this.path[v];
        !m && g.options.layoutScroll && g.scroll && g !== g.root && (Bn(x.x, -g.scroll.offset.x), Bn(x.y, -g.scroll.offset.y)), hi(g.latestValues) && Ho(x, g.latestValues, g.layout?.layoutBox);
      }
      return hi(this.latestValues) && Ho(x, this.latestValues, this.layout?.layoutBox), x;
    }
    removeTransform(h) {
      const m = ie();
      hn(m, h);
      for (let y = 0; y < this.path.length; y++) {
        const x = this.path[y];
        if (!hi(x.latestValues))
          continue;
        let v;
        x.instance && ($d(x.latestValues) && x.updateSnapshot(), v = ie(), hn(v, x.measurePageBox())), dy(m, x.latestValues, x.snapshot?.layoutBox, v);
      }
      return hi(this.latestValues) && dy(m, this.latestValues), m;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== ue.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = ue.timestamp;
      const w = this.getClosestProjectingParent();
      w && this.linkedParentVersion !== w.layoutVersion && !w.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && w && w.layout ? this.createRelativeTarget(w, this.layout.layoutBox, w.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = ie(), this.targetWithTransforms = ie()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), a5(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : hn(this.target, this.layout.layoutBox), _x(this.target, this.targetDelta)) : hn(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && w && !!w.resumingFrom == !!this.resumingFrom && !w.options.layoutScroll && w.target && this.animationProgress !== 1 ? this.createRelativeTarget(w, this.target, w.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || $d(this.parent.latestValues) || Ex(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(h, m, y) {
      this.relativeParent = h, this.linkedParentVersion = h.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = ie(), this.relativeTargetOrigin = ie(), Jo(this.relativeTargetOrigin, m, y, this.options.layoutAnchor || void 0), hn(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const h = this.getLead(), m = !!this.resumingFrom || this !== h;
      let y = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (y = !1), m && (this.isSharedProjectionDirty || this.isTransformDirty) && (y = !1), this.resolvedRelativeTargetAt === ue.timestamp && (y = !1), y)
        return;
      const { layout: x, layoutId: v } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(x || v))
        return;
      hn(this.layoutCorrected, this.layout.layoutBox);
      const g = this.treeScale.x, w = this.treeScale.y;
      z3(this.layoutCorrected, this.treeScale, this.path, m), h.layout && !h.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (h.target = h.layout.layoutBox, h.targetWithTransforms = ie());
      const { target: T } = h;
      if (!T) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (ly(this.prevProjectionDelta.x, this.projectionDelta.x), ly(this.prevProjectionDelta.y, this.projectionDelta.y)), Rl(this.projectionDelta, this.layoutCorrected, T, this.latestValues), (this.treeScale.x !== g || this.treeScale.y !== w || !vy(this.projectionDelta.x, this.prevProjectionDelta.x) || !vy(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", T));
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
      this.prevProjectionDelta = ps(), this.projectionDelta = ps(), this.projectionDeltaWithTransform = ps();
    }
    setAnimationOrigin(h, m = !1, y) {
      const x = this.snapshot, v = x ? x.latestValues : {}, g = { ...this.latestValues }, w = ps();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !m;
      const T = ie(), A = x ? x.source : void 0, k = this.layout ? this.layout.source : void 0, C = A !== k, V = this.getStack(), q = !V || V.members.length <= 1, L = !!(C && !q && this.options.crossfade === !0 && !this.path.some(O5));
      this.animationProgress = 0;
      let H;
      const K = y?.interpolateProjection(h);
      this.mixTargetDelta = (Y) => {
        const Q = Y / 1e3, G = K?.(Q);
        G ? (w.x.translate = G.x, w.x.scale = Bt(h.x.scale, 1, Q), w.x.origin = h.x.origin, w.x.originPoint = h.x.originPoint, w.y.translate = G.y, w.y.scale = Bt(h.y.scale, 1, Q), w.y.origin = h.y.origin, w.y.originPoint = h.y.originPoint) : (jy(w.x, h.x, Q), jy(w.y, h.y, Q)), this.setTargetDelta(w), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Jo(T, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), z5(this.relativeTarget, this.relativeTargetOrigin, T, Q), H && r5(this.relativeTarget, H) && (this.isProjectionDirty = !1), H || (H = ie()), hn(H, this.relativeTarget)), C && (this.animationValues = g, u5(g, v, this.latestValues, Q, L, q)), G && G.rotate !== void 0 && (this.animationValues || (this.animationValues = g), this.animationValues.pathRotation = G.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = Q;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(h) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (an(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = Nt.update(() => {
        Yo.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = yn(0)), this.motionValue.jump(0, !1), this.currentAnimation = h5(this.motionValue, [0, 1e3], {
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
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(y5), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const h = this.getLead();
      let { targetWithTransforms: m, target: y, layout: x, latestValues: v } = h;
      if (!(!m || !y || !x)) {
        if (this !== h && this.layout && x && Zx(this.options.animationType, this.layout.layoutBox, x.layoutBox)) {
          y = this.target || ie();
          const g = Ne(this.layout.layoutBox.x);
          y.x.min = h.target.x.min, y.x.max = y.x.min + g;
          const w = Ne(this.layout.layoutBox.y);
          y.y.min = h.target.y.min, y.y.max = y.y.min + w;
        }
        hn(m, y), Ho(m, v), Rl(this.projectionDeltaWithTransform, this.layoutCorrected, m, v);
      }
    }
    registerSharedNode(h, m) {
      this.sharedNodes.has(h) || this.sharedNodes.set(h, new v5()), this.sharedNodes.get(h).add(m);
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
        this.needsReset = !1, h.visibility = "", h.opacity = "", h.pointerEvents = qo(m?.pointerEvents) || "", h.transform = y ? y(this.latestValues, "") : "none";
        return;
      }
      const x = this.getLead();
      if (!this.projectionDelta || !this.layout || !x.target) {
        this.options.layoutId && (h.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, h.pointerEvents = qo(m?.pointerEvents) || ""), this.hasProjected && !hi(this.latestValues) && (h.transform = y ? y({}, "") : "none", this.hasProjected = !1);
        return;
      }
      h.visibility = "";
      const v = x.animationValues || x.latestValues;
      this.applyTransformsToTarget();
      let g = o5(this.projectionDeltaWithTransform, this.treeScale, v);
      y && (g = y(v, g)), h.transform = g;
      const { x: w, y: T } = this.projectionDelta;
      h.transformOrigin = `${w.origin * 100}% ${T.origin * 100}% 0`, x.animationValues ? h.opacity = x === this ? v.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : v.opacityExit : h.opacity = x === this ? v.opacity !== void 0 ? v.opacity : "" : v.opacityExit !== void 0 ? v.opacityExit : 0;
      for (const A in Kd) {
        if (v[A] === void 0)
          continue;
        const { correct: k, applyTo: C, isCSSVariable: V } = Kd[A], q = g === "none" ? v[A] : k(v[A], x);
        if (C) {
          const L = C.length;
          for (let H = 0; H < L; H++)
            h[C[H]] = q;
        } else
          V ? this.options.visualElement.renderState.vars[A] = q : h[A] = q;
      }
      this.options.layoutId && (h.pointerEvents = x === this ? qo(m?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((h) => h.currentAnimation?.stop()), this.root.nodes.forEach(wy), this.root.sharedNodes.clear();
    }
  };
}
function b5(a) {
  a.updateLayout();
}
function w5(a) {
  const i = a.resumeFrom?.snapshot || a.snapshot;
  if (a.isLead() && a.layout && i && a.hasListeners("didUpdate")) {
    const { layoutBox: l, measuredBox: r } = a.layout, { animationType: f } = a.options, d = i.source !== a.layout.source;
    if (f === "size")
      Un((v) => {
        const g = d ? i.measuredBox[v] : i.layoutBox[v], w = Ne(g);
        g.min = l[v].min, g.max = g.min + w;
      });
    else if (f === "x" || f === "y") {
      const v = f === "x" ? "y" : "x";
      Qd(d ? i.measuredBox[v] : i.layoutBox[v], l[v]);
    } else Zx(f, i.layoutBox, l) && Un((v) => {
      const g = d ? i.measuredBox[v] : i.layoutBox[v], w = Ne(l[v]);
      g.max = g.min + w, a.relativeTarget && !a.currentAnimation && (a.isProjectionDirty = !0, a.relativeTarget[v].max = a.relativeTarget[v].min + w);
    });
    const h = ps();
    Rl(h, l, i.layoutBox);
    const m = ps();
    d ? Rl(m, a.applyTransform(r, !0), i.measuredBox) : Rl(m, l, i.layoutBox);
    const y = !qx(h);
    let x = !1;
    if (!a.resumeFrom) {
      const v = a.getClosestProjectingParent();
      if (v && !v.resumeFrom) {
        const { snapshot: g, layout: w } = v;
        if (g && w) {
          const T = a.options.layoutAnchor || void 0, A = ie();
          Jo(A, i.layoutBox, g.layoutBox, T);
          const k = ie();
          Jo(k, l, w.layoutBox, T), Yx(A, k) || (x = !0), v.options.layoutRoot && (a.relativeTarget = k, a.relativeTargetOrigin = A, a.relativeParent = v);
        }
      }
    }
    a.notifyListeners("didUpdate", {
      layout: l,
      snapshot: i,
      delta: m,
      layoutDelta: h,
      hasLayoutChanged: y,
      hasRelativeLayoutChanged: x
    });
  } else if (a.isLead()) {
    const { onExitComplete: l } = a.options;
    l && l();
  }
  a.options.transition = void 0;
}
function S5(a) {
  a.parent && (a.isProjecting() || (a.isProjectionDirty = a.parent.isProjectionDirty), a.isSharedProjectionDirty || (a.isSharedProjectionDirty = !!(a.isProjectionDirty || a.parent.isProjectionDirty || a.parent.isSharedProjectionDirty)), a.isTransformDirty || (a.isTransformDirty = a.parent.isTransformDirty));
}
function T5(a) {
  a.isProjectionDirty = a.isSharedProjectionDirty = a.isTransformDirty = !1;
}
function j5(a) {
  a.clearSnapshot();
}
function wy(a) {
  a.clearMeasurements();
}
function N5(a) {
  a.isLayoutDirty = !0, a.updateLayout();
}
function Sy(a) {
  a.isLayoutDirty = !1;
}
function k5(a) {
  a.isAnimationBlocked && a.layout && !a.isLayoutDirty && (a.snapshot = a.layout, a.isLayoutDirty = !0);
}
function A5(a) {
  const { visualElement: i } = a.options;
  i && i.getProps().onBeforeLayoutMeasure && i.notify("BeforeLayoutMeasure"), a.resetTransform();
}
function Ty(a) {
  a.finishAnimation(), a.targetDelta = a.relativeTarget = a.target = void 0, a.isProjectionDirty = !0;
}
function E5(a) {
  a.resolveTargetDelta();
}
function _5(a) {
  a.calcProjection();
}
function M5(a) {
  a.resetSkewAndRotation();
}
function C5(a) {
  a.removeLeadSnapshot();
}
function jy(a, i, l) {
  a.translate = Bt(i.translate, 0, l), a.scale = Bt(i.scale, 1, l), a.origin = i.origin, a.originPoint = i.originPoint;
}
function Ny(a, i, l, r) {
  a.min = Bt(i.min, l.min, r), a.max = Bt(i.max, l.max, r);
}
function z5(a, i, l, r) {
  Ny(a.x, i.x, l.x, r), Ny(a.y, i.y, l.y, r);
}
function O5(a) {
  return a.animationValues && a.animationValues.opacityExit !== void 0;
}
const D5 = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, ky = (a) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(a), Ay = ky("applewebkit/") && !ky("chrome/") ? Math.round : ze;
function Ey(a) {
  a.min = Ay(a.min), a.max = Ay(a.max);
}
function R5(a) {
  Ey(a.x), Ey(a.y);
}
function Zx(a, i, l) {
  return a === "position" || a === "preserve-aspect" && !n5(gy(i), gy(l), 0.2);
}
function V5(a) {
  return a !== a.root && a.scroll?.wasRoot;
}
const L5 = $x({
  attachResizeListener: (a, i) => ql(a, "resize", i),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), fd = {
  current: void 0
}, Kx = $x({
  measureScroll: (a) => ({
    x: a.scrollLeft,
    y: a.scrollTop
  }),
  defaultParent: () => {
    if (!fd.current) {
      const a = new L5({});
      a.mount(window), a.setOptions({ layoutScroll: !0 }), fd.current = a;
    }
    return fd.current;
  },
  resetTransform: (a, i) => {
    a.style.transform = i !== void 0 ? i : "none";
  },
  checkIsScrollRoot: (a) => window.getComputedStyle(a).position === "fixed"
}), Kl = O.createContext({
  transformPagePoint: (a) => a,
  isStatic: !1,
  reducedMotion: "never"
});
function _y(a, i) {
  if (typeof a == "function")
    return a(i);
  a != null && (a.current = i);
}
function U5(...a) {
  return (i) => {
    let l = !1;
    const r = a.map((f) => {
      const d = _y(f, i);
      return !l && typeof d == "function" && (l = !0), d;
    });
    if (l)
      return () => {
        for (let f = 0; f < r.length; f++) {
          const d = r[f];
          typeof d == "function" ? d() : _y(a[f], null);
        }
      };
  };
}
function B5(...a) {
  return O.useCallback(U5(...a), a);
}
class H5 extends O.Component {
  getSnapshotBeforeUpdate(i) {
    const l = this.props.childRef.current;
    if (Dl(l) && i.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const r = l.offsetParent, f = Dl(r) && r.offsetWidth || 0, d = Dl(r) && r.offsetHeight || 0, h = getComputedStyle(l), m = this.props.sizeRef.current;
      m.height = parseFloat(h.height), m.width = parseFloat(h.width), m.top = l.offsetTop, m.left = l.offsetLeft, m.right = f - m.width - m.left, m.bottom = d - m.height - m.top, m.direction = h.direction;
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
function q5({ children: a, isPresent: i, anchorX: l, anchorY: r, root: f, pop: d }) {
  const h = O.useId(), m = O.useRef(null), y = O.useRef({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: x } = O.useContext(Kl), v = d !== !1 ? a.props?.ref ?? a?.ref : void 0, g = B5(m, v);
  return O.useInsertionEffect(() => {
    const { width: w, height: T, top: A, left: k, right: C, bottom: V, direction: q } = y.current;
    if (i || d === !1 || !m.current || !w || !T)
      return;
    const L = q === "rtl", H = l === "left" ? L ? `right: ${C}` : `left: ${k}` : L ? `left: ${k}` : `right: ${C}`, K = r === "bottom" ? `bottom: ${V}` : `top: ${A}`;
    m.current.dataset.motionPopId = h;
    const Y = document.createElement("style");
    x && (Y.nonce = x);
    const Q = f ?? document.head;
    return Q.appendChild(Y), Y.sheet && Y.sheet.insertRule(`
          [data-motion-pop-id="${h}"] {
            position: absolute !important;
            width: ${w}px !important;
            height: ${T}px !important;
            ${H}px !important;
            ${K}px !important;
          }
        `), () => {
      m.current?.removeAttribute("data-motion-pop-id"), Q.contains(Y) && Q.removeChild(Y);
    };
  }, [i]), u.jsx(H5, { isPresent: i, childRef: m, sizeRef: y, pop: d, children: d === !1 ? a : O.cloneElement(a, { ref: g }) });
}
const Y5 = ({ children: a, initial: i, isPresent: l, onExitComplete: r, custom: f, presenceAffectsLayout: d, mode: h, anchorX: m, anchorY: y, root: x }) => {
  const v = Ua(G5), g = O.useId(), w = O.useRef(l), T = O.useRef(r);
  Gl(() => {
    w.current = l, T.current = r;
  });
  let A = !0, k = O.useMemo(() => (A = !1, {
    id: g,
    initial: i,
    isPresent: l,
    custom: f,
    onExitComplete: (C) => {
      v.set(C, !0);
      for (const V of v.values())
        if (!V)
          return;
      r && r();
    },
    register: (C) => (v.set(C, !1), () => {
      v.delete(C), !w.current && !v.size && T.current?.();
    })
  }), [l, v, r]);
  return d && A && (k = { ...k }), O.useMemo(() => {
    v.forEach((C, V) => v.set(V, !1));
  }, [l]), O.useEffect(() => {
    !l && !v.size && r && r();
  }, [l]), a = u.jsx(q5, { pop: h === "popLayout", isPresent: l, anchorX: m, anchorY: y, root: x, children: a }), u.jsx(ac.Provider, { value: k, children: a });
};
function G5() {
  return /* @__PURE__ */ new Map();
}
function Qx(a = !0) {
  const i = O.useContext(ac);
  if (i === null)
    return [!0, null];
  const { isPresent: l, onExitComplete: r, register: f } = i, d = O.useId();
  O.useEffect(() => {
    if (a)
      return f(d);
  }, [a]);
  const h = O.useCallback(() => a && r && r(d), [d, r, a]);
  return !l && r ? [!1, h] : [!0];
}
const Eo = (a) => a.key || "";
function My(a) {
  const i = [];
  return O.Children.forEach(a, (l) => {
    O.isValidElement(l) && i.push(l);
  }), i;
}
const Lh = ({ children: a, custom: i, initial: l = !0, onExitComplete: r, presenceAffectsLayout: f = !0, mode: d = "sync", propagate: h = !1, anchorX: m = "left", anchorY: y = "top", root: x }) => {
  const [v, g] = Qx(h), w = O.useMemo(() => My(a), [a]), T = h && !v ? [] : w.map(Eo), A = O.useRef(!0), k = O.useRef(w), C = Ua(() => /* @__PURE__ */ new Map()), V = O.useRef(/* @__PURE__ */ new Set()), [q, L] = O.useState(w), [H, K] = O.useState(w);
  Gl(() => {
    A.current = !1, k.current = w;
    for (let G = 0; G < H.length; G++) {
      const at = Eo(H[G]);
      T.includes(at) ? (C.delete(at), V.current.delete(at)) : C.get(at) !== !0 && C.set(at, !1);
    }
  }, [H, T.length, T.join("-")]);
  const Y = [];
  if (w !== q) {
    let G = [...w];
    for (let at = 0; at < H.length; at++) {
      const P = H[at], rt = Eo(P);
      T.includes(rt) || (G.splice(at, 0, P), Y.push(P));
    }
    return d === "wait" && Y.length && (G = Y), K(My(G)), L(w), null;
  }
  const { forceRender: Q } = O.useContext(uh);
  return u.jsx(u.Fragment, { children: H.map((G) => {
    const at = Eo(G), P = h && !v ? !1 : w === H || T.includes(at), rt = () => {
      if (V.current.has(at))
        return;
      if (C.has(at))
        V.current.add(at), C.set(at, !0);
      else
        return;
      let Z = !0;
      C.forEach((Lt) => {
        Lt || (Z = !1);
      }), Z && (Q?.(), K(k.current), h && g?.(), r && r());
    };
    return u.jsx(Y5, { isPresent: P, initial: !A.current || l ? void 0 : !1, custom: i, presenceAffectsLayout: f, mode: d, root: x, onExitComplete: P ? void 0 : rt, anchorX: m, anchorY: y, children: G }, at);
  }) });
}, Px = O.createContext({ strict: !1 }), Cy = {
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
let zy = !1;
function X5() {
  if (zy)
    return;
  const a = {};
  for (const i in Cy)
    a[i] = {
      isEnabled: (l) => Cy[i].some((r) => !!l[r])
    };
  Nx(a), zy = !0;
}
function Jx() {
  return X5(), E3();
}
function $5(a) {
  const i = Jx();
  for (const l in a)
    i[l] = {
      ...i[l],
      ...a[l]
    };
  Nx(i);
}
const Z5 = /* @__PURE__ */ new Set([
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
function Fo(a) {
  return a.startsWith("while") || a.startsWith("drag") && a !== "draggable" || a.startsWith("layout") || a.startsWith("onTap") || a.startsWith("onPan") || a.startsWith("onLayout") || Z5.has(a);
}
var K5 = (a) => {
  throw new Error("optional peer dependency not bundled: " + a);
};
let Fx = (a) => !Fo(a);
function Q5(a) {
  typeof a == "function" && (Fx = (i) => i.startsWith("on") ? !Fo(i) : a(i));
}
try {
  Q5(K5("@emotion/is-prop-valid").default);
} catch {
}
function P5(a, i, l) {
  const r = {};
  for (const f in a)
    f === "values" && typeof a.values == "object" || se(a[f]) || (Fx(f) || l === !0 && Fo(f) || !i && !Fo(f) || // If trying to use native HTML drag events, forward drag listeners
    a.draggable && f.startsWith("onDrag")) && (r[f] = a[f]);
  return r;
}
const oc = /* @__PURE__ */ O.createContext({});
function J5(a, i) {
  if (rc(a)) {
    const { initial: l, animate: r } = a;
    return {
      initial: l === !1 || Hl(l) ? l : void 0,
      animate: Hl(r) ? r : void 0
    };
  }
  return a.inherit !== !1 ? i : {};
}
function F5(a) {
  const { initial: i, animate: l } = J5(a, O.useContext(oc));
  return O.useMemo(() => ({ initial: i, animate: l }), [Oy(i), Oy(l)]);
}
function Oy(a) {
  return Array.isArray(a) ? a.join(" ") : a;
}
const Uh = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Wx(a, i, l) {
  for (const r in i)
    !se(i[r]) && !zx(r, l) && (a[r] = i[r]);
}
function W5({ transformTemplate: a }, i) {
  return O.useMemo(() => {
    const l = Uh();
    return Rh(l, i, a), Object.assign({}, l.vars, l.style);
  }, [i]);
}
function I5(a, i) {
  const l = a.style || {}, r = {};
  return Wx(r, l, a), Object.assign(r, W5(a, i)), r;
}
function t4(a, i) {
  const l = {}, r = I5(a, i);
  return a.drag && a.dragListener !== !1 && (l.draggable = !1, r.userSelect = r.WebkitUserSelect = r.WebkitTouchCallout = "none", r.touchAction = a.drag === !0 ? "none" : `pan-${a.drag === "x" ? "y" : "x"}`), a.tabIndex === void 0 && (a.onTap || a.onTapStart || a.whileTap) && (l.tabIndex = 0), l.style = r, l;
}
const Ix = () => ({
  ...Uh(),
  attrs: {}
});
function e4(a, i, l, r) {
  const f = O.useMemo(() => {
    const d = Ix();
    return Ox(d, i, Rx(r), a.transformTemplate, a.style), {
      ...d.attrs,
      style: { ...d.style }
    };
  }, [i]);
  if (a.style) {
    const d = {};
    Wx(d, a.style, a), f.style = { ...d, ...f.style };
  }
  return f;
}
const n4 = [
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
function Bh(a) {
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
      !!(n4.indexOf(a) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(a))
    )
  );
}
function a4(a, i, l, { latestValues: r }, f, d = !1, h) {
  const y = (h ?? Bh(a) ? e4 : t4)(i, r, f, a), x = P5(i, typeof a == "string", d), v = a !== O.Fragment ? { ...x, ...y, ref: l } : {}, { children: g } = i, w = O.useMemo(() => se(g) ? g.get() : g, [g]);
  return O.createElement(a, {
    ...v,
    children: w
  });
}
function i4({ scrapeMotionValuesFromProps: a, createRenderState: i }, l, r, f) {
  return {
    latestValues: s4(l, r, f, a),
    renderState: i()
  };
}
function s4(a, i, l, r) {
  const f = {}, d = r(a, {});
  for (const w in d)
    f[w] = qo(d[w]);
  let { initial: h, animate: m } = a;
  const y = rc(a), x = Tx(a);
  i && x && !y && a.inherit !== !1 && (h === void 0 && (h = i.initial), m === void 0 && (m = i.animate));
  let v = l ? l.initial === !1 : !1;
  v = v || h === !1;
  const g = v ? m : h;
  if (g && typeof g != "boolean" && !lc(g)) {
    const w = Array.isArray(g) ? g : [g];
    for (let T = 0; T < w.length; T++) {
      const A = Eh(a, w[T]);
      if (A) {
        const { transitionEnd: k, transition: C, ...V } = A;
        for (const q in V) {
          let L = V[q];
          if (Array.isArray(L)) {
            const H = v ? L.length - 1 : 0;
            L = L[H];
          }
          L !== null && (f[q] = L);
        }
        for (const q in k)
          f[q] = k[q];
      }
    }
  }
  return f;
}
const tb = (a) => (i, l) => {
  const r = O.useContext(oc), f = O.useContext(ac), d = () => i4(a, i, r, f);
  return l ? d() : Ua(d);
}, l4 = /* @__PURE__ */ tb({
  scrapeMotionValuesFromProps: Vh,
  createRenderState: Uh
}), r4 = /* @__PURE__ */ tb({
  scrapeMotionValuesFromProps: Vx,
  createRenderState: Ix
}), o4 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function c4(a, i, l) {
  const r = O.useRef(l);
  O.useInsertionEffect(() => {
    r.current = l;
  });
  const f = O.useRef(null);
  return O.useCallback((d) => {
    d && a.onMount?.(d), i && (d ? i.mount(d) : i.unmount());
    const h = r.current;
    if (typeof h == "function")
      if (d) {
        const m = h(d);
        typeof m == "function" && (f.current = m);
      } else f.current ? (f.current(), f.current = null) : h(d);
    else h && (h.current = d);
  }, [i]);
}
const eb = O.createContext({});
function ds(a) {
  return a && typeof a == "object" && Object.prototype.hasOwnProperty.call(a, "current");
}
function u4(a, i, l, r, f, d) {
  const { visualElement: h } = O.useContext(oc), m = O.useContext(Px), y = O.useContext(ac), x = O.useContext(Kl), v = x.reducedMotion, g = x.skipAnimations, w = O.useRef(null), T = O.useRef(!1);
  r = r || m.renderer, !w.current && r && (w.current = r(a, {
    visualState: i,
    parent: h,
    props: l,
    presenceContext: y,
    blockInitialAnimation: y ? y.initial === !1 : !1,
    reducedMotionConfig: v,
    skipAnimations: g,
    isSVG: d
  }), T.current && w.current && (w.current.manuallyAnimateOnMount = !0));
  const A = w.current, k = O.useContext(eb);
  A && !A.projection && f && (A.type === "html" || A.type === "svg") && f4(w.current, l, f, k);
  const C = O.useRef(!1);
  O.useInsertionEffect(() => {
    A && C.current && A.update(l, y);
  });
  const V = l[cx], q = O.useRef(!!V && typeof window < "u" && !window.MotionHandoffIsComplete?.(V) && window.MotionHasOptimisedAnimation?.(V));
  return Gl(() => {
    T.current = !0, A && (C.current = !0, window.MotionIsMounted = !0, A.updateFeatures(), A.scheduleRenderMicrotask(), q.current && A.animationState && A.animationState.animateChanges());
  }), O.useEffect(() => {
    A && (!q.current && A.animationState && A.animationState.animateChanges(), q.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(V);
    }), q.current = !1), A.enteringChildren = void 0);
  }), A;
}
function f4(a, i, l, r) {
  const { layoutId: f, layout: d, drag: h, dragConstraints: m, layoutScroll: y, layoutRoot: x, layoutAnchor: v, layoutCrossfade: g } = i;
  a.projection = new l(a.latestValues, i["data-framer-portal-id"] ? void 0 : nb(a.parent)), a.projection.setOptions({
    layoutId: f,
    layout: d,
    alwaysMeasureLayout: !!h || m && ds(m),
    visualElement: a,
    /**
     * TODO: Update options in an effect. This could be tricky as it'll be too late
     * to update by the time layout animations run.
     * We also need to fix this safeToRemove by linking it up to the one returned by usePresence,
     * ensuring it gets called if there's no potential layout animations.
     *
     */
    animationType: typeof d == "string" ? d : "both",
    initialPromotionConfig: r,
    crossfade: g,
    layoutScroll: y,
    layoutRoot: x,
    layoutAnchor: v
  });
}
function nb(a) {
  if (a)
    return a.options.allowProjection !== !1 ? a.projection : nb(a.parent);
}
function dd(a, { forwardMotionProps: i = !1, type: l } = {}, r, f) {
  r && $5(r);
  const d = l ? l === "svg" : Bh(a), h = d ? r4 : l4;
  function m(x, v) {
    let g;
    const w = {
      ...O.useContext(Kl),
      ...x,
      layoutId: d4(x)
    }, { isStatic: T } = w, A = F5(x), k = h(x, T);
    if (!T && typeof window < "u") {
      h4();
      const C = m4(w);
      g = C.MeasureLayout, A.visualElement = u4(a, k, w, f, C.ProjectionNode, d);
    }
    return u.jsxs(oc.Provider, { value: A, children: [g && A.visualElement ? u.jsx(g, { visualElement: A.visualElement, ...w }) : null, a4(a, x, c4(k, A.visualElement, v), k, T, i, d)] });
  }
  m.displayName = `motion.${typeof a == "string" ? a : `create(${a.displayName ?? a.name ?? ""})`}`;
  const y = O.forwardRef(m);
  return y[o4] = a, y;
}
function d4({ layoutId: a }) {
  const i = O.useContext(uh).id;
  return i && a !== void 0 ? i + "-" + a : a;
}
function h4(a, i) {
  O.useContext(Px).strict;
}
function m4(a) {
  const i = Jx(), { drag: l, layout: r } = i;
  if (!l && !r)
    return {};
  const f = { ...l, ...r };
  return {
    MeasureLayout: l?.isEnabled(a) || r?.isEnabled(a) ? f.MeasureLayout : void 0,
    ProjectionNode: f.ProjectionNode
  };
}
function p4(a, i) {
  if (typeof Proxy > "u")
    return dd;
  const l = /* @__PURE__ */ new Map(), r = (d, h) => dd(d, h, a, i), f = (d, h) => r(d, h);
  return new Proxy(f, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (d, h) => h === "create" ? r : (l.has(h) || l.set(h, dd(h, void 0, a, i)), l.get(h))
  });
}
const g4 = (a, i) => i.isSVG ?? Bh(a) ? new $3(i) : new B3(i, {
  allowProjection: a !== O.Fragment
});
class v4 extends Ya {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(i) {
    super(i), i.animationState || (i.animationState = J3(i));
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
    const { animate: i } = this.node.getProps(), { animate: l } = this.node.prevProps || {};
    i !== l && this.updateAnimationControlsSubscription();
  }
  unmount() {
    this.node.animationState.reset(), this.unmountControls?.();
  }
}
let y4 = 0;
class x4 extends Ya {
  constructor() {
    super(...arguments), this.id = y4++, this.isExitComplete = !1;
  }
  update() {
    if (!this.node.presenceContext)
      return;
    const { isPresent: i, onExitComplete: l } = this.node.presenceContext, { isPresent: r } = this.node.prevPresenceContext || {};
    if (!this.node.animationState || i === r)
      return;
    if (i && r === !1) {
      if (this.isExitComplete) {
        const { initial: d, custom: h } = this.node.getProps();
        if (typeof d == "string" || typeof d == "object" && d !== null && !Array.isArray(d)) {
          const m = vi(this.node, d, h);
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
    l && !i && f.then(() => {
      this.isExitComplete = !0, l(this.id);
    });
  }
  mount() {
    const { register: i, onExitComplete: l } = this.node.presenceContext || {};
    l && l(this.id), i && (this.unmount = i(this.id));
  }
  unmount() {
  }
}
const b4 = {
  animation: {
    Feature: v4
  },
  exit: {
    Feature: x4
  }
};
function Ql(a) {
  return {
    point: {
      x: a.pageX,
      y: a.pageY
    }
  };
}
const w4 = (a) => (i) => Ch(i) && a(i, Ql(i));
function Vl(a, i, l, r) {
  return ql(a, i, w4(l), r);
}
const ab = ({ current: a }) => a ? a.ownerDocument.defaultView : null, Dy = (a, i) => Math.abs(a - i);
function S4(a, i) {
  const l = Dy(a.x, i.x), r = Dy(a.y, i.y);
  return Math.sqrt(l ** 2 + r ** 2);
}
const Ry = /* @__PURE__ */ new Set(["auto", "scroll"]);
class ib {
  constructor(i, l, { transformPagePoint: r, contextWindow: f = window, dragSnapToOrigin: d = !1, distanceThreshold: h = 3, element: m } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (A) => {
      this.handleScroll(A.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = _o(this.lastRawMoveEventInfo, this.transformPagePoint));
      const A = hd(this.lastMoveEventInfo, this.history), k = this.startEvent !== null, C = S4(A.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!k && !C)
        return;
      const { point: V } = A, { timestamp: q } = ue;
      this.history.push({ ...V, timestamp: q });
      const { onStart: L, onMove: H } = this.handlers;
      k || (L && L(this.lastMoveEvent, A), this.startEvent = this.lastMoveEvent), H && H(this.lastMoveEvent, A);
    }, this.handlePointerMove = (A, k) => {
      this.lastMoveEvent = A, this.lastRawMoveEventInfo = k, this.lastMoveEventInfo = _o(k, this.transformPagePoint), Nt.update(this.updatePoint, !0);
    }, this.handlePointerUp = (A, k) => {
      this.end();
      const { onEnd: C, onSessionEnd: V, resumeAnimation: q } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && q && q(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const L = hd(A.type === "pointercancel" ? this.lastMoveEventInfo : _o(k, this.transformPagePoint), this.history);
      this.startEvent && C && C(A, L), V && V(A, L);
    }, !Ch(i))
      return;
    this.dragSnapToOrigin = d, this.handlers = l, this.transformPagePoint = r, this.distanceThreshold = h, this.contextWindow = f || window;
    const y = Ql(i), x = _o(y, this.transformPagePoint), { point: v } = x, { timestamp: g } = ue;
    this.history = [{ ...v, timestamp: g }];
    const { onSessionStart: w } = l;
    w && w(i, hd(x, this.history));
    const T = { passive: !0, capture: !0 };
    this.removeListeners = Xl(Vl(this.contextWindow, "pointermove", this.handlePointerMove, T), Vl(this.contextWindow, "pointerup", this.handlePointerUp, T), Vl(this.contextWindow, "pointercancel", this.handlePointerUp, T)), m && this.startScrollTracking(m);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(i) {
    let l = i.parentElement;
    for (; l; ) {
      const r = getComputedStyle(l);
      (Ry.has(r.overflowX) || Ry.has(r.overflowY)) && this.scrollPositions.set(l, {
        x: l.scrollLeft,
        y: l.scrollTop
      }), l = l.parentElement;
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
    const l = this.scrollPositions.get(i);
    if (!l)
      return;
    const r = i === window, f = r ? { x: window.scrollX, y: window.scrollY } : {
      x: i.scrollLeft,
      y: i.scrollTop
    }, d = { x: f.x - l.x, y: f.y - l.y };
    d.x === 0 && d.y === 0 || (r ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += d.x, this.lastMoveEventInfo.point.y += d.y) : this.history.length > 0 && (this.history[0].x -= d.x, this.history[0].y -= d.y), this.scrollPositions.set(i, f), Nt.update(this.updatePoint, !0));
  }
  updateHandlers(i) {
    this.handlers = i;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), an(this.updatePoint);
  }
}
function _o(a, i) {
  return i ? { point: i(a.point) } : a;
}
function Vy(a, i) {
  return { x: a.x - i.x, y: a.y - i.y };
}
function hd({ point: a }, i) {
  return {
    point: a,
    delta: Vy(a, sb(i)),
    offset: Vy(a, T4(i)),
    velocity: j4(i, 0.1)
  };
}
function T4(a) {
  return a[0];
}
function sb(a) {
  return a[a.length - 1];
}
function j4(a, i) {
  if (a.length < 2)
    return { x: 0, y: 0 };
  let l = a.length - 1, r = null;
  const f = sb(a);
  for (; l >= 0 && (r = a[l], !(f.timestamp - r.timestamp > /* @__PURE__ */ $e(i))); )
    l--;
  if (!r)
    return { x: 0, y: 0 };
  r === a[0] && a.length > 2 && f.timestamp - r.timestamp > /* @__PURE__ */ $e(i) * 2 && (r = a[1]);
  const d = /* @__PURE__ */ en(f.timestamp - r.timestamp);
  if (d === 0)
    return { x: 0, y: 0 };
  const h = {
    x: (f.x - r.x) / d,
    y: (f.y - r.y) / d
  };
  return h.x === 1 / 0 && (h.x = 0), h.y === 1 / 0 && (h.y = 0), h;
}
function N4(a, { min: i, max: l }, r) {
  return i !== void 0 && a < i ? a = r ? Bt(i, a, r.min) : Math.max(a, i) : l !== void 0 && a > l && (a = r ? Bt(l, a, r.max) : Math.min(a, l)), a;
}
function Ly(a, i, l) {
  return {
    min: i !== void 0 ? a.min + i : void 0,
    max: l !== void 0 ? a.max + l - (a.max - a.min) : void 0
  };
}
function k4(a, { top: i, left: l, bottom: r, right: f }) {
  return {
    x: Ly(a.x, l, f),
    y: Ly(a.y, i, r)
  };
}
function Uy(a, i) {
  let l = i.min - a.min, r = i.max - a.max;
  return i.max - i.min < a.max - a.min && ([l, r] = [r, l]), { min: l, max: r };
}
function A4(a, i) {
  return {
    x: Uy(a.x, i.x),
    y: Uy(a.y, i.y)
  };
}
function E4(a, i) {
  let l = 0.5;
  const r = Ne(a), f = Ne(i);
  return f > r ? l = /* @__PURE__ */ xs(i.min, i.max - r, a.min) : r > f && (l = /* @__PURE__ */ xs(a.min, a.max - f, i.min)), Sn(0, 1, l);
}
function _4(a, i) {
  const l = {};
  return i.min !== void 0 && (l.min = i.min - a.min), i.max !== void 0 && (l.max = i.max - a.min), l;
}
const Pd = 0.35;
function M4(a = Pd) {
  return a === !1 ? a = 0 : a === !0 && (a = Pd), {
    x: By(a, "left", "right"),
    y: By(a, "top", "bottom")
  };
}
function By(a, i, l) {
  return {
    min: Hy(a, i),
    max: Hy(a, l)
  };
}
function Hy(a, i) {
  return typeof a == "number" ? a : a[i] || 0;
}
const C4 = /* @__PURE__ */ new WeakMap();
class z4 {
  constructor(i) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = ie(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = i;
  }
  start(i, { snapToCursor: l = !1, distanceThreshold: r } = {}) {
    const { presenceContext: f } = this.visualElement;
    if (f && f.isPresent === !1)
      return;
    const d = (g) => {
      l && this.snapToCursor(Ql(g).point), this.stopAnimation();
    }, h = (g, w) => {
      const { drag: T, dragPropagation: A, onDragStart: k } = this.getProps();
      if (T && !A && (this.openDragLock && this.openDragLock(), this.openDragLock = n3(T), !this.openDragLock))
        return;
      this.latestPointerEvent = g, this.latestPanInfo = w, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Un((V) => {
        let q = this.getAxisMotionValue(V).get() || 0;
        if (Hn.test(q)) {
          const { projection: L } = this.visualElement;
          if (L && L.layout) {
            const H = L.layout.layoutBox[V];
            H && (q = Ne(H) * (parseFloat(q) / 100));
          }
        }
        this.originPoint[V] = q;
      }), k && Nt.update(() => k(g, w), !1, !0), Ud(this.visualElement, "transform");
      const { animationState: C } = this.visualElement;
      C && C.setActive("whileDrag", !0);
    }, m = (g, w) => {
      this.latestPointerEvent = g, this.latestPanInfo = w;
      const { dragPropagation: T, dragDirectionLock: A, onDirectionLock: k, onDrag: C } = this.getProps();
      if (!T && !this.openDragLock)
        return;
      const { offset: V } = w;
      if (A && this.currentDirection === null) {
        this.currentDirection = D4(V), this.currentDirection !== null && k && k(this.currentDirection);
        return;
      }
      this.updateAxis("x", w.point, V), this.updateAxis("y", w.point, V), this.visualElement.render(), C && Nt.update(() => C(g, w), !1, !0);
    }, y = (g, w) => {
      this.latestPointerEvent = g, this.latestPanInfo = w, this.stop(g, w), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, x = () => {
      const { dragSnapToOrigin: g } = this.getProps();
      (g || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: v } = this.getProps();
    this.panSession = new ib(i, {
      onSessionStart: d,
      onStart: h,
      onMove: m,
      onSessionEnd: y,
      resumeAnimation: x
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: v,
      distanceThreshold: r,
      contextWindow: ab(this.visualElement),
      element: this.visualElement.current
    });
  }
  /**
   * @internal
   */
  stop(i, l) {
    const r = i || this.latestPointerEvent, f = l || this.latestPanInfo, d = this.isDragging;
    if (this.cancel(), !d || !f || !r)
      return;
    const { velocity: h } = f;
    this.startAnimation(h);
    const { onDragEnd: m } = this.getProps();
    m && Nt.postRender(() => m(r, f));
  }
  /**
   * @internal
   */
  cancel() {
    this.isDragging = !1;
    const { projection: i, animationState: l } = this.visualElement;
    i && (i.isAnimationBlocked = !1), this.endPanSession();
    const { dragPropagation: r } = this.getProps();
    !r && this.openDragLock && (this.openDragLock(), this.openDragLock = null), l && l.setActive("whileDrag", !1);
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
  updateAxis(i, l, r) {
    const { drag: f } = this.getProps();
    if (!r || !Mo(i, f, this.currentDirection))
      return;
    const d = this.getAxisMotionValue(i);
    let h = this.originPoint[i] + r[i];
    this.constraints && this.constraints[i] && (h = N4(h, this.constraints[i], this.elastic[i])), d.set(h);
  }
  resolveConstraints() {
    const { dragConstraints: i, dragElastic: l } = this.getProps(), r = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, f = this.constraints;
    i && ds(i) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : i && r ? this.constraints = k4(r.layoutBox, i) : this.constraints = !1, this.elastic = M4(l), f !== this.constraints && !ds(i) && r && this.constraints && !this.hasMutatedConstraints && Un((d) => {
      this.constraints !== !1 && this.getAxisMotionValue(d) && (this.constraints[d] = _4(r.layoutBox[d], this.constraints[d]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: i, onMeasureDragConstraints: l } = this.getProps();
    if (!i || !ds(i))
      return !1;
    const r = i.current, { projection: f } = this.visualElement;
    if (!f || !f.layout)
      return !1;
    f.root && (f.root.scroll = void 0, f.root.updateScroll());
    const d = O3(r, f.root, this.visualElement.getTransformPagePoint());
    let h = A4(f.layout.layoutBox, d);
    if (l) {
      const m = l(M3(h));
      this.hasMutatedConstraints = !!m, m && (h = Ax(m));
    }
    return h;
  }
  startAnimation(i) {
    const { drag: l, dragMomentum: r, dragElastic: f, dragTransition: d, dragSnapToOrigin: h, onDragTransitionEnd: m } = this.getProps(), y = this.constraints || {}, x = Un((v) => {
      if (!Mo(v, l, this.currentDirection))
        return;
      let g = y && y[v] || {};
      (h === !0 || h === v) && (g = { min: 0, max: 0 });
      const w = f ? 200 : 1e6, T = f ? 40 : 1e7, A = {
        type: "inertia",
        velocity: r ? i[v] : 0,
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
  startAxisValueAnimation(i, l) {
    const r = this.getAxisMotionValue(i);
    return Ud(this.visualElement, i), r.start(Ah(i, r, 0, l, this.visualElement, !1));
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
    const l = `_drag${i.toUpperCase()}`, f = this.visualElement.getProps()[l];
    return f || this.visualElement.getValue(i, this.visualElement.latestValues[i] ?? 0);
  }
  snapToCursor(i) {
    Un((l) => {
      const { drag: r } = this.getProps();
      if (!Mo(l, r, this.currentDirection))
        return;
      const { projection: f } = this.visualElement, d = this.getAxisMotionValue(l);
      if (f && f.layout) {
        const { min: h, max: m } = f.layout.layoutBox[l], y = d.get() || 0;
        d.set(i[l] - Bt(h, m, 0.5) + y);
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
    const { drag: i, dragConstraints: l } = this.getProps(), { projection: r } = this.visualElement;
    if (!ds(l) || !r || !this.constraints)
      return;
    this.stopAnimation();
    const f = { x: 0, y: 0 };
    Un((h) => {
      const m = this.getAxisMotionValue(h);
      if (m && this.constraints !== !1) {
        const y = m.get();
        f[h] = E4({ min: y, max: y }, this.constraints[h]);
      }
    });
    const { transformTemplate: d } = this.visualElement.getProps();
    this.visualElement.current.style.transform = d ? d({}, "") : "none", r.root && r.root.updateScroll(), r.updateLayout(), this.constraints = !1, this.resolveConstraints(), Un((h) => {
      if (!Mo(h, i, null))
        return;
      const m = this.getAxisMotionValue(h), { min: y, max: x } = this.constraints[h];
      m.set(Bt(y, x, f[h]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    C4.set(this.visualElement, this);
    const i = this.visualElement.current, l = Vl(i, "pointerdown", (x) => {
      const { drag: v, dragListener: g = !0 } = this.getProps(), w = x.target, T = w !== i && o3(w);
      v && g && !T && this.start(x);
    });
    let r;
    const f = () => {
      const { dragConstraints: x } = this.getProps();
      ds(x) && x.current && (this.constraints = this.resolveRefConstraints(), r || (r = O4(i, x.current, () => this.scalePositionWithinConstraints())));
    }, { projection: d } = this.visualElement, h = d.addEventListener("measure", f);
    d && !d.layout && (d.root && d.root.updateScroll(), d.updateLayout()), Nt.read(f);
    const m = ql(window, "resize", () => this.scalePositionWithinConstraints()), y = d.addEventListener("didUpdate", (({ delta: x, hasLayoutChanged: v }) => {
      this.isDragging && v && (Un((g) => {
        const w = this.getAxisMotionValue(g);
        w && (this.originPoint[g] += x[g].translate, w.set(w.get() + x[g].translate));
      }), this.visualElement.render());
    }));
    return () => {
      m(), l(), h(), y && y(), r && r();
    };
  }
  getProps() {
    const i = this.visualElement.getProps(), { drag: l = !1, dragDirectionLock: r = !1, dragPropagation: f = !1, dragConstraints: d = !1, dragElastic: h = Pd, dragMomentum: m = !0 } = i;
    return {
      ...i,
      drag: l,
      dragDirectionLock: r,
      dragPropagation: f,
      dragConstraints: d,
      dragElastic: h,
      dragMomentum: m
    };
  }
}
function qy(a) {
  let i = !0;
  return () => {
    if (i) {
      i = !1;
      return;
    }
    a();
  };
}
function O4(a, i, l) {
  const r = Gd(a, qy(l)), f = Gd(i, qy(l));
  return () => {
    r(), f();
  };
}
function Mo(a, i, l) {
  return (i === !0 || i === a) && (l === null || l === a);
}
function D4(a, i = 10) {
  let l = null;
  return Math.abs(a.y) > i ? l = "y" : Math.abs(a.x) > i && (l = "x"), l;
}
class R4 extends Ya {
  constructor(i) {
    super(i), this.removeGroupControls = ze, this.removeListeners = ze, this.controls = new z4(i);
  }
  mount() {
    const { dragControls: i } = this.node.getProps();
    i && (this.removeGroupControls = i.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || ze;
  }
  update() {
    const { dragControls: i } = this.node.getProps(), { dragControls: l } = this.node.prevProps || {};
    i !== l && (this.removeGroupControls(), i && (this.removeGroupControls = i.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const md = (a) => (i, l) => {
  a && Nt.update(() => a(i, l), !1, !0);
};
class V4 extends Ya {
  constructor() {
    super(...arguments), this.removePointerDownListener = ze;
  }
  onPointerDown(i) {
    this.session = new ib(i, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: ab(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: i, onPanStart: l, onPan: r, onPanEnd: f } = this.node.getProps();
    return {
      onSessionStart: md(i),
      onStart: md(l),
      onMove: md(r),
      onEnd: (d, h) => {
        delete this.session, f && Nt.postRender(() => f(d, h));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Vl(this.node.current, "pointerdown", (i) => this.onPointerDown(i));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let pd = !1;
class L4 extends O.Component {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: i, layoutGroup: l, switchLayoutGroup: r, layoutId: f } = this.props, { projection: d } = i;
    d && (l.group && l.group.add(d), r && r.register && f && r.register(d), pd && d.root.didUpdate(), d.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), d.setOptions({
      ...d.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), Yo.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(i) {
    const { layoutDependency: l, visualElement: r, drag: f, isPresent: d } = this.props, { projection: h } = r;
    return h && (h.isPresent = d, i.layoutDependency !== l && h.setOptions({
      ...h.options,
      layoutDependency: l
    }), pd = !0, f || i.layoutDependency !== l || l === void 0 || i.isPresent !== d ? h.willUpdate() : this.safeToRemove(), i.isPresent !== d && (d ? h.promote() : h.relegate() || Nt.postRender(() => {
      const m = h.getStack();
      (!m || !m.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: i, layoutAnchor: l } = this.props, { projection: r } = i;
    r && (r.options.layoutAnchor = l, r.root.didUpdate(), ws.postRender(() => {
      !r.currentAnimation && r.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: i, layoutGroup: l, switchLayoutGroup: r } = this.props, { projection: f } = i;
    pd = !0, f && (f.scheduleCheckAfterUnmount(), l && l.group && l.group.remove(f), r && r.deregister && r.deregister(f));
  }
  safeToRemove() {
    const { safeToRemove: i } = this.props;
    i && i();
  }
  render() {
    return null;
  }
}
function lb(a) {
  const [i, l] = Qx(), r = O.useContext(uh);
  return u.jsx(L4, { ...a, layoutGroup: r, switchLayoutGroup: O.useContext(eb), isPresent: i, safeToRemove: l });
}
const U4 = {
  pan: {
    Feature: V4
  },
  drag: {
    Feature: R4,
    ProjectionNode: Kx,
    MeasureLayout: lb
  }
};
function Yy(a, i, l) {
  const { props: r } = a;
  a.animationState && r.whileHover && a.animationState.setActive("whileHover", l === "Start");
  const f = "onHover" + l, d = r[f];
  d && Nt.postRender(() => d(i, Ql(i)));
}
class B4 extends Ya {
  mount() {
    const { current: i } = this.node;
    i && (this.unmount = i3(i, (l, r) => (Yy(this.node, r, "Start"), (f) => Yy(this.node, f, "End"))));
  }
  unmount() {
  }
}
class H4 extends Ya {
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
    this.unmount = Xl(ql(this.node.current, "focus", () => this.onFocus()), ql(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Gy(a, i, l) {
  const { props: r } = a;
  if (a.current instanceof HTMLButtonElement && a.current.disabled)
    return;
  a.animationState && r.whileTap && a.animationState.setActive("whileTap", l === "Start");
  const f = "onTap" + (l === "End" ? "" : l), d = r[f];
  d && Nt.postRender(() => d(i, Ql(i)));
}
class q4 extends Ya {
  mount() {
    const { current: i } = this.node;
    if (!i)
      return;
    const { globalTapTarget: l, propagate: r } = this.node.props;
    this.unmount = u3(i, (f, d) => (Gy(this.node, d, "Start"), (h, { success: m }) => Gy(this.node, h, m ? "End" : "Cancel")), {
      useGlobalTarget: l,
      stopPropagation: r?.tap === !1
    });
  }
  unmount() {
  }
}
const Jd = /* @__PURE__ */ new WeakMap(), gd = /* @__PURE__ */ new WeakMap(), Y4 = (a) => {
  const i = Jd.get(a.target);
  i && i(a);
}, G4 = (a) => {
  a.forEach(Y4);
};
function X4({ root: a, ...i }) {
  const l = a || document;
  gd.has(l) || gd.set(l, {});
  const r = gd.get(l), f = JSON.stringify(i);
  return r[f] || (r[f] = new IntersectionObserver(G4, { root: a, ...i })), r[f];
}
function $4(a, i, l) {
  const r = X4(i);
  return Jd.set(a, l), r.observe(a), () => {
    Jd.delete(a), r.unobserve(a);
  };
}
const Z4 = {
  some: 0,
  all: 1
};
class K4 extends Ya {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: i = {} } = this.node.getProps(), { root: l, margin: r, amount: f = "some", once: d } = i, h = {
      root: l ? l.current : void 0,
      rootMargin: r,
      threshold: typeof f == "number" ? f : Z4[f]
    }, m = (y) => {
      const { isIntersecting: x } = y;
      if (this.isInView === x || (this.isInView = x, d && !x && this.hasEnteredView))
        return;
      x && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", x);
      const { onViewportEnter: v, onViewportLeave: g } = this.node.getProps(), w = x ? v : g;
      w && w(y);
    };
    this.stopObserver = $4(this.node.current, h, m);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: i, prevProps: l } = this.node;
    ["amount", "margin", "root"].some(Q4(i, l)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function Q4({ viewport: a = {} }, { viewport: i = {} } = {}) {
  return (l) => a[l] !== i[l];
}
const P4 = {
  inView: {
    Feature: K4
  },
  tap: {
    Feature: q4
  },
  focus: {
    Feature: H4
  },
  hover: {
    Feature: B4
  }
}, J4 = {
  layout: {
    ProjectionNode: Kx,
    MeasureLayout: lb
  }
}, F4 = {
  ...b4,
  ...P4,
  ...U4,
  ...J4
}, Tn = /* @__PURE__ */ p4(F4, g4);
function W4(a, i, l) {
  O.useInsertionEffect(() => a.on(i, l), [a, i, l]);
}
function Wo(a) {
  return typeof window > "u" ? !1 : a ? W1() : Nh();
}
const I4 = 50, Xy = () => ({
  current: 0,
  offset: [],
  progress: 0,
  scrollLength: 0,
  targetOffset: 0,
  targetLength: 0,
  containerLength: 0,
  velocity: 0
}), tk = () => ({
  time: 0,
  x: Xy(),
  y: Xy()
}), ek = {
  x: {
    length: "Width",
    position: "Left"
  },
  y: {
    length: "Height",
    position: "Top"
  }
};
function $y(a, i, l, r) {
  const f = l[i], { length: d, position: h } = ek[i], m = f.current, y = l.time;
  f.current = Math.abs(a[`scroll${h}`]), f.scrollLength = a[`scroll${d}`] - a[`client${d}`], f.offset.length = 0, f.offset[0] = 0, f.offset[1] = f.scrollLength, f.progress = /* @__PURE__ */ xs(0, f.scrollLength, f.current);
  const x = r - y;
  f.velocity = x > I4 ? 0 : /* @__PURE__ */ hh(f.current - m, x);
}
function nk(a, i, l) {
  $y(a, "x", i, l), $y(a, "y", i, l), i.time = l;
}
function ak(a, i) {
  const l = { x: 0, y: 0 };
  let r = a;
  for (; r && r !== i; )
    if (Dl(r))
      l.x += r.offsetLeft, l.y += r.offsetTop, r = r.offsetParent;
    else if (r.tagName === "svg") {
      const f = r.getBoundingClientRect();
      r = r.parentElement;
      const d = r.getBoundingClientRect();
      l.x += f.left - d.left, l.y += f.top - d.top;
    } else if (r instanceof SVGGraphicsElement) {
      const { x: f, y: d } = r.getBBox();
      l.x += f, l.y += d;
      let h = null, m = r.parentNode;
      for (; !h; )
        m.tagName === "svg" && (h = m), m = r.parentNode;
      r = h;
    } else
      break;
  return l;
}
const Fd = {
  start: 0,
  center: 0.5,
  end: 1
};
function Zy(a, i, l = 0) {
  let r = 0;
  if (a in Fd && (a = Fd[a]), typeof a == "string") {
    const f = parseFloat(a);
    a.endsWith("px") ? r = f : a.endsWith("%") ? a = f / 100 : a.endsWith("vw") ? r = f / 100 * document.documentElement.clientWidth : a.endsWith("vh") ? r = f / 100 * document.documentElement.clientHeight : a = f;
  }
  return typeof a == "number" && (r = i * a), l + r;
}
const ik = [0, 0];
function sk(a, i, l, r) {
  let f = Array.isArray(a) ? a : ik, d = 0, h = 0;
  return typeof a == "number" ? f = [a, a] : typeof a == "string" && (a = a.trim(), a.includes(" ") ? f = a.split(" ") : f = [a, Fd[a] ? a : "0"]), d = Zy(f[0], l, r), h = Zy(f[1], i), d - h;
}
const _l = {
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
}, lk = { x: 0, y: 0 };
function rk(a) {
  return "getBBox" in a && a.tagName !== "svg" ? a.getBBox() : { width: a.clientWidth, height: a.clientHeight };
}
function ok(a, i, l) {
  const { offset: r = _l.All } = l, { target: f = a, axis: d = "y" } = l, h = d === "y" ? "height" : "width", m = f !== a ? ak(f, a) : lk, y = f === a ? { width: a.scrollWidth, height: a.scrollHeight } : rk(f), x = {
    width: a.clientWidth,
    height: a.clientHeight
  };
  i[d].offset.length = 0;
  let v = !i[d].interpolate;
  const g = r.length;
  for (let w = 0; w < g; w++) {
    const T = sk(r[w], x[h], y[h], m[d]);
    !v && T !== i[d].interpolatorOffsets[w] && (v = !0), i[d].offset[w] = T;
  }
  v && (i[d].interpolate = wh(i[d].offset, K1(r), { clamp: !1 }), i[d].interpolatorOffsets = [...i[d].offset]), i[d].progress = Sn(0, 1, i[d].interpolate(i[d].current));
}
function ck(a, i = a, l) {
  if (l.x.targetOffset = 0, l.y.targetOffset = 0, i !== a) {
    let r = i;
    for (; r && r !== a; )
      l.x.targetOffset += r.offsetLeft, l.y.targetOffset += r.offsetTop, r = r.offsetParent;
  }
  l.x.targetLength = i === a ? i.scrollWidth : i.clientWidth, l.y.targetLength = i === a ? i.scrollHeight : i.clientHeight, l.x.containerLength = a.clientWidth, l.y.containerLength = a.clientHeight;
}
function uk(a, i, l, r = {}) {
  return {
    measure: (f) => {
      ck(a, r.target, l), nk(a, l, f), (r.offset || r.target) && ok(a, l, r);
    },
    notify: () => i(l)
  };
}
const fs = /* @__PURE__ */ new WeakMap(), Ky = /* @__PURE__ */ new WeakMap(), vd = /* @__PURE__ */ new WeakMap(), Qy = /* @__PURE__ */ new WeakMap(), Co = /* @__PURE__ */ new WeakMap(), Py = (a) => a === document.scrollingElement ? window : a;
function rb(a, { container: i = document.scrollingElement, trackContentSize: l = !1, ...r } = {}) {
  if (!i)
    return ze;
  let f = vd.get(i);
  f || (f = /* @__PURE__ */ new Set(), vd.set(i, f));
  const d = tk(), h = uk(i, a, d, r);
  if (f.add(h), !fs.has(i)) {
    const y = () => {
      for (const w of f)
        w.measure(ue.timestamp);
      Nt.preUpdate(x);
    }, x = () => {
      for (const w of f)
        w.notify();
    }, v = () => Nt.read(y);
    fs.set(i, v);
    const g = Py(i);
    window.addEventListener("resize", v), i !== document.documentElement && Ky.set(i, Gd(i, v)), g.addEventListener("scroll", v), v();
  }
  if (l && !Co.has(i)) {
    const y = fs.get(i), x = {
      width: i.scrollWidth,
      height: i.scrollHeight
    };
    Qy.set(i, x);
    const v = () => {
      const w = i.scrollWidth, T = i.scrollHeight;
      (x.width !== w || x.height !== T) && (y(), x.width = w, x.height = T);
    }, g = Nt.read(v, !0);
    Co.set(i, g);
  }
  const m = fs.get(i);
  return Nt.read(m, !1, !0), () => {
    an(m);
    const y = vd.get(i);
    if (!y || (y.delete(h), y.size))
      return;
    const x = fs.get(i);
    fs.delete(i), x && (Py(i).removeEventListener("scroll", x), Ky.get(i)?.(), window.removeEventListener("resize", x));
    const v = Co.get(i);
    v && (an(v), Co.delete(i)), Qy.delete(i);
  };
}
const fk = [
  [_l.Enter, "entry"],
  [_l.Exit, "exit"],
  [_l.Any, "cover"],
  [_l.All, "contain"]
], Jy = {
  start: 0,
  end: 1
};
function dk(a) {
  const i = a.trim().split(/\s+/);
  if (i.length !== 2)
    return;
  const l = Jy[i[0]], r = Jy[i[1]];
  if (!(l === void 0 || r === void 0))
    return [l, r];
}
function hk(a) {
  if (a.length !== 2)
    return;
  const i = [];
  for (const l of a)
    if (Array.isArray(l))
      i.push(l);
    else if (typeof l == "string") {
      const r = dk(l);
      if (!r)
        return;
      i.push(r);
    } else
      return;
  return i;
}
function mk(a, i) {
  const l = hk(a);
  if (!l)
    return !1;
  for (let r = 0; r < 2; r++) {
    const f = l[r], d = i[r];
    if (f[0] !== d[0] || f[1] !== d[1])
      return !1;
  }
  return !0;
}
function Hh(a) {
  if (!a)
    return { rangeStart: "contain 0%", rangeEnd: "contain 100%" };
  for (const [i, l] of fk)
    if (mk(a, i))
      return { rangeStart: `${l} 0%`, rangeEnd: `${l} 100%` };
}
const Fy = /* @__PURE__ */ new Map();
function Wy(a) {
  const i = { value: 0 }, l = rb((r) => {
    i.value = r[a.axis].progress * 100;
  }, a);
  return { currentTime: i, cancel: l };
}
function ob({ source: a, container: i, ...l }) {
  const { axis: r } = l;
  a && (i = a);
  let f = Fy.get(i);
  f || (f = /* @__PURE__ */ new Map(), Fy.set(i, f));
  const d = l.target ?? "self";
  let h = f.get(d);
  h || (h = {}, f.set(d, h));
  const m = r + (l.offset ?? []).join(",");
  return h[m] || (l.target && Wo(l.target) ? Hh(l.offset) ? h[m] = new ViewTimeline({
    subject: l.target,
    axis: r
  }) : h[m] = Wy({
    container: i,
    ...l
  }) : Wo() ? h[m] = new ScrollTimeline({
    source: i,
    axis: r
  }) : h[m] = Wy({
    container: i,
    ...l
  })), h[m];
}
function pk(a, i) {
  const l = ob(i), r = i.target ? Hh(i.offset) : void 0, f = i.target ? Wo(i.target) && !!r : Wo();
  return a.attachTimeline({
    timeline: f ? l : void 0,
    ...r && f && {
      rangeStart: r.rangeStart,
      rangeEnd: r.rangeEnd
    },
    observe: (d) => (d.pause(), Sx((h) => {
      d.time = d.iterationDuration * h;
    }, l))
  });
}
function gk(a) {
  return a && (a.target || a.offset);
}
function vk(a) {
  return a.length === 2;
}
function yk(a, i) {
  return vk(a) || gk(i) ? rb((l) => {
    a(l[i.axis].progress, l);
  }, i) : Sx(a, ob(i));
}
function cb(a, { axis: i = "y", container: l = document.scrollingElement, ...r } = {}) {
  if (!l)
    return ze;
  const f = { axis: i, container: l, ...r };
  return typeof a == "function" ? yk(a, f) : pk(a, f);
}
const xk = () => ({
  scrollX: yn(0),
  scrollY: yn(0),
  scrollXProgress: yn(0),
  scrollYProgress: yn(0)
}), gs = (a) => a ? !a.current : !1;
function Iy(a, i, l, r) {
  return {
    // Refs attach child-first; defer so target.current is populated
    // before scroll() reads it.
    factory: (f) => {
      let d;
      const h = () => {
        if (gs(l) || gs(r)) {
          ws.read(h);
          return;
        }
        d = cb(f, {
          ...i,
          axis: a,
          container: l?.current || void 0,
          target: r?.current || void 0
        });
      };
      return ws.read(h), () => {
        vx(h), d?.();
      };
    },
    times: [0, 1],
    keyframes: [0, 1],
    ease: (f) => f,
    duration: 1
  };
}
function bk(a, i) {
  return typeof window > "u" ? !1 : a ? W1() && !!Hh(i) : Nh();
}
function wk({ container: a, target: i, ...l } = {}) {
  const r = Ua(xk);
  bk(i, l.offset) && (r.scrollXProgress.accelerate = Iy("x", l, a, i), r.scrollYProgress.accelerate = Iy("y", l, a, i));
  const f = O.useRef(null), d = O.useRef(!1), h = O.useCallback(() => (f.current = cb((m, { x: y, y: x }) => {
    r.scrollX.set(y.current), r.scrollXProgress.set(y.progress), r.scrollY.set(x.current), r.scrollYProgress.set(x.progress);
  }, {
    ...l,
    container: a?.current || void 0,
    target: i?.current || void 0
  }), () => {
    f.current?.();
  }), [a, i, JSON.stringify(l.offset)]);
  return Gl(() => {
    if (d.current = !1, gs(a) || gs(i)) {
      d.current = !0;
      return;
    } else
      return h();
  }, [h]), O.useEffect(() => {
    if (!d.current)
      return;
    let m;
    const y = () => {
      const x = gs(a), v = gs(i);
      !x && !v && (m = h());
    };
    return ws.read(y), () => {
      vx(y), m?.();
    };
  }, [h]), r;
}
function ub(a) {
  const i = Ua(() => yn(a)), { isStatic: l } = O.useContext(Kl);
  if (l) {
    const [, r] = O.useState(a);
    O.useEffect(() => i.on("change", r), []);
  }
  return i;
}
function fb(a, i) {
  const l = ub(i()), r = () => l.set(i());
  return r(), Gl(() => {
    const f = () => Nt.preRender(r, !1, !0), d = a.map((h) => h.on("change", f));
    return () => {
      d.forEach((h) => h()), an(r);
    };
  }), l;
}
function Sk(a) {
  Ol.current = [], a();
  const i = fb(Ol.current, a);
  return Ol.current = void 0, i;
}
function Io(a, i, l, r) {
  if (typeof a == "function")
    return Sk(a);
  if (l !== void 0 && !Array.isArray(l) && typeof i != "function")
    return Tk(a, i, l, r);
  const h = typeof i == "function" ? i : b3(i, l, r), m = Array.isArray(a) ? t1(a, h) : t1([a], ([x]) => h(x)), y = Array.isArray(a) ? void 0 : a.accelerate;
  return y && !y.isTransformed && typeof i != "function" && Array.isArray(l) && r?.clamp !== !1 && (m.accelerate = {
    ...y,
    times: i,
    keyframes: l,
    isTransformed: !0
  }), m;
}
function t1(a, i) {
  const l = Ua(() => []);
  return fb(a, () => {
    l.length = 0;
    const r = a.length;
    for (let f = 0; f < r; f++)
      l[f] = a[f].get();
    return i(l);
  });
}
function Tk(a, i, l, r) {
  const f = Ua(() => Object.keys(l)), d = Ua(() => ({}));
  for (const h of f)
    d[h] = Io(a, i, l[h], r);
  return d;
}
function jk(a, i = {}) {
  const { isStatic: l } = O.useContext(Kl), r = () => se(a) ? a.get() : a;
  if (l)
    return Io(r);
  const f = ub(r());
  return O.useInsertionEffect(() => w3(f, a, i), [f, JSON.stringify(i)]), f;
}
function Nk(a, i = {}) {
  return jk(a, { type: "spring", ...i });
}
function Ha(a, i = 1) {
  if (a == null) return "—";
  const l = Math.abs(a), r = ["B", "KB", "MB", "GB", "TB", "PB"];
  let f = 0, d = a;
  for (; l >= 1024 ** (f + 1) && f < r.length - 1; )
    d = a / 1024 ** (f + 1), f += 1;
  return `${d.toFixed(f === 0 ? 0 : i)} ${r[f]}`;
}
function pt(a, i = 1) {
  return a == null || !Number.isFinite(a) ? "—" : a.toFixed(i);
}
function ys(a, i = 0) {
  return a == null ? "—" : `${a.toFixed(i)}%`;
}
function kk(a) {
  if (!a) return "—";
  const i = typeof a == "number" ? new Date(a * 1e3) : new Date(a);
  return Number.isNaN(i.getTime()) ? String(a) : i.toLocaleString([], { month: "short", day: "2-digit", hour12: !1 }).replace(",", "");
}
function As(a, i = Date.now() / 1e3) {
  if (!a) return "never";
  const l = Math.max(0, i - a);
  return l < 2 ? "now" : l < 60 ? `${l.toFixed(0)}s ago` : l < 3600 ? `${(l / 60).toFixed(0)}m ago` : l < 86400 ? `${(l / 3600).toFixed(1)}h ago` : `${(l / 86400).toFixed(1)}d ago`;
}
const tc = {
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
let Wd = { ...tc };
function Ak(a) {
  Wd = { ...tc, ...a ?? {} };
}
const Ek = [
  ["thermal_warn", "thermal_crit"],
  ["vram_warn", "vram_crit"],
  ["util_warn", "util_crit"],
  ["power_warn", "power_crit"],
  ["mem_warn", "mem_crit"],
  ["swap_warn", "swap_crit"],
  ["load_warn", "load_crit"],
  ["disk_warn", "disk_crit"]
];
function Id(a) {
  const i = Ek.find(([f]) => f === a), l = a, r = i?.[1] ?? a;
  return {
    warn: Wd[l] ?? tc[l],
    crit: Wd[r] ?? tc[r]
  };
}
function db(a, i, l) {
  return a == null || Number.isNaN(a) ? "idle" : a >= l ? "crit" : a >= i ? "warn" : "ok";
}
function Es(a, i) {
  const { warn: l, crit: r } = Id(i);
  return db(a, l, r);
}
const sa = (a) => Es(a, "thermal_warn"), Ll = (a) => Es(a, "util_warn"), _k = (a) => Es(a, "mem_warn"), hb = (a) => Es(a, "disk_warn"), Mk = (a) => Es(a, "vram_warn"), Ck = (a) => Es(a, "power_warn"), zk = (a, i, l) => db(a, i ?? Id("thermal_warn").warn, l ?? Id("thermal_crit").crit);
function Ok(a) {
  return a === "crit" ? "crit" : a === "warn" ? "warn" : "ok";
}
const nn = {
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
}, Dk = {
  tool_missing: "TOOL MISSING",
  endpoint_unreachable: "HOST DOWN",
  not_configured: "NOT CONFIGURED",
  no_data_yet: "NO AGENT YET"
};
function la(a, i) {
  return a === "unavailable" ? i && Dk[i] || yd.unavailable : yd[a ?? ""] ?? yd.unavailable;
}
const Rk = {
  tool_missing: "Tool not installed",
  endpoint_unreachable: "Host unreachable",
  not_configured: "Not configured",
  no_data_yet: "No agent data yet"
};
function Vk(a, i) {
  return a === "unavailable" ? i && Rk[i] || "No data available" : a === "stale" ? "Stale feed" : a === "unauthorized" ? "Not authorized" : "Collection error";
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
function Lk(a) {
  return a.replace(/[_-]/g, " ").replace(/\b\w/g, (i) => i.toUpperCase());
}
const th = { container: null, scrollable: !1 }, mb = O.createContext(th);
function Uk(a) {
  const [i, l] = O.useState(th);
  return O.useEffect(() => {
    const r = () => {
      const h = a.current;
      if (!h) {
        l(th);
        return;
      }
      let m = h.parentElement;
      for (; m && m !== document.body; ) {
        const y = getComputedStyle(m);
        if (/(auto|scroll)/.test(y.overflowY) && m.scrollHeight > m.clientHeight + 8) {
          l({ container: m, scrollable: !0 });
          return;
        }
        m = m.parentElement;
      }
      l({
        container: null,
        scrollable: document.documentElement.scrollHeight > document.documentElement.clientHeight + 8
      });
    };
    r();
    const f = () => r();
    window.addEventListener("resize", f);
    const d = typeof ResizeObserver == "function" ? new ResizeObserver(f) : null;
    return d && a.current && d.observe(a.current), () => {
      window.removeEventListener("resize", f), d?.disconnect();
    };
  }, [a]), i;
}
function Bk() {
  return O.useContext(mb);
}
function bn({
  points: a,
  height: i = 46,
  min: l,
  max: r,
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
    const A = new ResizeObserver((k) => {
      const C = k[0]?.contentRect.width ?? 0;
      C > 0 && w(Math.round(C));
    });
    return A.observe(T), () => A.disconnect();
  }, []), O.useEffect(() => {
    const T = x.current;
    if (!T) return;
    const A = Math.min(window.devicePixelRatio || 1, 2.5);
    T.width = Math.max(1, Math.floor(g * A)), T.height = Math.floor(i * A);
    const k = T.getContext("2d");
    if (!k) return;
    k.setTransform(A, 0, 0, A, 0, 0), k.clearRect(0, 0, g, i);
    const C = a.map((P) => P[1]);
    if (C.length < 2) {
      k.strokeStyle = "color-mix(in oklab, " + nn[f] + " 30%, transparent)", k.lineWidth = 1, k.beginPath(), k.moveTo(2, i / 2), k.lineTo(g - 2, i / 2), k.stroke();
      return;
    }
    const V = l ?? Math.min(...C), q = r ?? Math.max(...C), L = q === V ? V + 1 : q, H = Math.max(2, i * 0.12), K = i - H * 2, Y = (P) => P / (C.length - 1) * (g - 2) + 1, Q = (P) => H + K - (P - V) / (L - V) * K, G = T.closest(".wp-root") ?? document.documentElement, at = getComputedStyle(G).getPropertyValue(
      f === "live" ? "--c-live" : f === "ok" ? "--c-ok" : f === "warn" ? "--c-warn" : f === "crit" ? "--c-crit" : "--c-idle"
    ).trim() || nn[f];
    if (d && (k.beginPath(), k.moveTo(Y(0), i), C.forEach((P, rt) => k.lineTo(Y(rt), Q(P))), k.lineTo(Y(C.length - 1), i), k.closePath(), k.fillStyle = e1(at, 0.12), k.fill()), k.beginPath(), C.forEach((P, rt) => rt ? k.lineTo(Y(rt), Q(P)) : k.moveTo(Y(rt), Q(P))), k.strokeStyle = at, k.lineWidth = h, k.lineJoin = "round", k.lineCap = "round", k.stroke(), m) {
      const P = Y(C.length - 1), rt = Q(C[C.length - 1]);
      k.beginPath(), k.arc(P, rt, 2.2, 0, Math.PI * 2), k.fillStyle = at, k.fill(), k.beginPath(), k.arc(P, rt, 4.6, 0, Math.PI * 2), k.strokeStyle = e1(at, 0.22), k.lineWidth = 1, k.stroke();
    }
  }, [a, g, i, l, r, f, d, h, m]), /* @__PURE__ */ u.jsx("div", { ref: v, className: `relative w-full ${y}`, style: { height: i }, children: /* @__PURE__ */ u.jsx("canvas", { ref: x, style: { width: "100%", height: i }, "aria-hidden": !0 }) });
}
function e1(a, i) {
  const l = a.trim();
  if (l.startsWith("#")) {
    const r = l.slice(1), f = r.length === 3 ? r.split("").map((y) => y + y).join("") : r, d = parseInt(f.slice(0, 2), 16), h = parseInt(f.slice(2, 4), 16), m = parseInt(f.slice(4, 6), 16);
    return `rgba(${d}, ${h}, ${m}, ${i})`;
  }
  if (l.startsWith("rgb")) {
    const r = l.match(/[\d.]+/g);
    if (r && r.length >= 3) return `rgba(${r[0]}, ${r[1]}, ${r[2]}, ${i})`;
  }
  return l;
}
function pb({
  value: a,
  max: i,
  label: l,
  unit: r = "",
  /* the SVG is drawn in this coordinate space but rendered with a clamped
     CSS width, so a 340px pane's single column never gets a 132px ring it
     cannot hold — the ring shrinks with the surface, the numbers stay legible */
  size: f = 132,
  tone: d,
  digits: h = 1,
  sublabel: m,
  arcSpan: y = 0.74
}) {
  const x = d ?? "live", v = f / 2 - 11, g = f / 2, w = f / 2, T = 90 + 360 * (1 - y) / 2, A = 360 * y, k = Math.max(0, Math.min(1, i > 0 ? a / i : 0)), C = 10, V = (H, K) => {
    const Y = (H - 90) * Math.PI / 180, Q = (K - 90) * Math.PI / 180, G = g + v * Math.cos(Y), at = w + v * Math.sin(Y), P = g + v * Math.cos(Q), rt = w + v * Math.sin(Q), Z = K - H > 180 ? 1 : 0;
    return `M ${G} ${at} A ${v} ${v} 0 ${Z} 1 ${P} ${rt}`;
  }, q = O.useMemo(() => `g-${Math.random().toString(36).slice(2, 8)}`, []), L = nn[x];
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
                  /* @__PURE__ */ u.jsx("stop", { offset: "0%", stopColor: L, stopOpacity: "0.55" }),
                  /* @__PURE__ */ u.jsx("stop", { offset: "100%", stopColor: L })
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
                  Tn.path,
                  {
                    d: V(T, T + A),
                    fill: "none",
                    stroke: `url(#${q})`,
                    strokeWidth: C,
                    strokeLinecap: "round",
                    initial: { pathLength: 0 },
                    animate: { pathLength: k },
                    transition: { type: "spring", stiffness: 52, damping: 18 }
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ u.jsxs("div", { className: "absolute inset-0 flex flex-col items-center justify-center", children: [
            /* @__PURE__ */ u.jsxs("span", { className: "kpi text-[1.55rem]", style: { color: "var(--ink)" }, children: [
              Number.isFinite(a) ? a.toFixed(h) : "—",
              /* @__PURE__ */ u.jsx("span", { className: "ml-0.5 text-[0.7rem] font-bold", style: { color: "var(--ink-3)" }, children: r })
            ] }),
            m && /* @__PURE__ */ u.jsx("span", { className: "label mt-0.5", children: m })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ u.jsx("span", { className: "label text-center", children: l })
  ] });
}
function qa({
  value: a,
  max: i = 100,
  tone: l = "live",
  height: r = 8,
  label: f,
  right: d
}) {
  const h = Math.max(0, Math.min(1, i > 0 ? a / i : 0));
  return /* @__PURE__ */ u.jsxs("div", { className: "w-full", children: [
    (f || d) && /* @__PURE__ */ u.jsxs("div", { className: "mb-1 flex items-baseline justify-between gap-2", children: [
      f && /* @__PURE__ */ u.jsx("span", { className: "label", children: f }),
      d && /* @__PURE__ */ u.jsx("span", { className: "num text-[0.7rem] font-bold ink-3", children: d })
    ] }),
    /* @__PURE__ */ u.jsx("div", { className: "neu-track w-full", style: { height: r }, children: /* @__PURE__ */ u.jsx(
      Tn.div,
      {
        className: "h-full rounded-full",
        style: {
          background: `linear-gradient(90deg, color-mix(in oklab, ${nn[l]} 60%, transparent), ${nn[l]})`
        },
        animate: { width: `${h * 100}%` },
        transition: { type: "spring", stiffness: 55, damping: 20 }
      }
    ) })
  ] });
}
function Jt({
  tone: a,
  text: i,
  pulse: l = !1
}) {
  return /* @__PURE__ */ u.jsxs(
    "span",
    {
      className: "wp-pill",
      style: {
        color: nn[a],
        /* tinted hairline: the accent is the border, not a filled box */
        borderColor: `color-mix(in oklab, ${nn[a]} 45%, var(--hairline))`,
        background: "color-mix(in oklab, var(--track) 80%, transparent)"
      },
      children: [
        /* @__PURE__ */ u.jsx(
          "span",
          {
            className: `h-1.5 w-1.5 rounded-full ${l ? "live-dot" : ""}`,
            style: { background: nn[a] }
          }
        ),
        i
      ]
    }
  );
}
function sn({
  children: a,
  span: i,
  className: l = "",
  /* entrance stagger, in seconds — mapped to the animation-range end so
     the reveal cascades down the grid without any JS delay */
  delay: r = 0,
  id: f
}) {
  const d = Math.min(70, 28 + r * 120), m = Bk().scrollable ? "wp-rise--scroll" : "wp-rise--mount", y = O.useRef(!1), x = O.useRef(null);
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
      className: `neu wp-card wp-rise ${m} ${i ?? ""} ${l}`,
      style: { "--wp-rise-to": `${d}%`, "--wp-rise-delay": `${r * 1e3}ms` },
      ref: x,
      children: a
    }
  );
}
function yi({
  title: a,
  icon: i,
  right: l,
  kicker: r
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
        r && /* @__PURE__ */ u.jsx("p", { className: "kicker mt-1", children: r })
      ] })
    ] }),
    l
  ] });
}
function xi({
  status: a,
  source: i,
  message: l,
  attempted: r,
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
          /* @__PURE__ */ u.jsx("span", { className: "mt-0.5 h-2 w-2 shrink-0 rounded-full", style: { background: nn[d] } }),
          /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ u.jsx("p", { className: "text-[0.72rem] font-extrabold uppercase tracking-[0.11em]", style: { color: nn[d] }, children: Vk(a, f) }),
            /* @__PURE__ */ u.jsx("p", { className: "mt-1 break-words text-[0.8rem] font-bold", style: { color: "var(--ink-2)" }, children: l || "no data returned" })
          ] })
        ]
      }
    ),
    r && r.length > 0 && /* @__PURE__ */ u.jsxs("details", { className: "text-[0.68rem] font-bold ink-3", children: [
      /* @__PURE__ */ u.jsx("summary", { className: "cursor-pointer select-none", children: "commands attempted" }),
      /* @__PURE__ */ u.jsx("ul", { className: "mt-1.5 space-y-1 pl-1", children: r.slice(0, 8).map((h, m) => /* @__PURE__ */ u.jsxs("li", { className: "truncate font-mono normal-case", children: [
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
function eh({
  value: a,
  unit: i,
  label: l,
  tone: r,
  hint: f
}) {
  return /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
    "/* the callout size is a custom property the card's own container query shrinks on a narrow surface, so a 340px pane never renders a 1.45rem number that overflows its column */",
    /* @__PURE__ */ u.jsxs(
      "p",
      {
        className: "kpi",
        style: {
          color: r ? nn[r] : "var(--ink)",
          fontSize: "var(--wp-kpi-size, 1.45rem)"
        },
        children: [
          a,
          i && /* @__PURE__ */ u.jsx("span", { className: "ml-1 text-[0.7rem] font-bold", style: { color: "var(--ink-3)" }, children: i })
        ]
      }
    ),
    /* @__PURE__ */ u.jsx("p", { className: "label mt-1 truncate", children: l }),
    f && /* @__PURE__ */ u.jsx("p", { className: "num mt-0.5 text-[0.68rem] font-bold ink-3", children: f })
  ] });
}
function Hk({
  tabs: a,
  active: i,
  onPick: l
}) {
  return /* @__PURE__ */ u.jsx("div", { className: "wp-tab-scroll", role: "tablist", "aria-label": "dashboard views", children: /* @__PURE__ */ u.jsx("div", { className: "wp-tab-group", children: a.map((r) => {
    const f = r.id === i;
    return /* @__PURE__ */ u.jsxs(
      "button",
      {
        role: "tab",
        "aria-selected": f,
        onClick: () => l(r.id),
        "aria-controls": `wp-pane-${r.id}`,
        className: `wp-tab ${f ? "is-active" : ""}`,
        style: { color: f ? "var(--ink)" : "var(--ink-2)" },
        children: [
          /* @__PURE__ */ u.jsx("span", { children: r.label }),
          r.badge && /* @__PURE__ */ u.jsx(
            "span",
            {
              className: `wp-tab-badge ${r.badgeTone === "crit" ? "is-crit" : r.badgeTone === "warn" ? "is-warn" : ""}`,
              children: r.badge
            }
          )
        ]
      },
      r.id
    );
  }) }) });
}
function zo({
  id: a,
  active: i,
  children: l
}) {
  return i ? /* @__PURE__ */ u.jsxs("div", { id: `wp-pane-${a}`, className: "wp-pane", role: "tabpanel", children: [
    " ",
    l,
    " "
  ] }) : null;
}
const n1 = 1400;
class qk {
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
    for (const [l, r] of Object.entries(i.backfill ?? {})) {
      const f = this.slice(l);
      r.snapshot && (f.snapshot = r.snapshot), r.resolution && (this.resolution = r.resolution);
      for (const [h, m] of Object.entries(r.points ?? {}))
        m.length && f.history.set(h, m.map((y) => [y[0], y[1]]));
      f.summary = r.summary ?? {};
      const d = /* @__PURE__ */ new Map();
      for (const [h, m] of f.history) m.length && d.set(h, m[m.length - 1]);
      f.latest = Object.fromEntries(d), f.version += 1;
    }
    this.link = "open", this.linkVersion += 1, this.emit();
  }
  applyTick(i) {
    this.lastTickAt = Date.now() / 1e3, this.clients = i.clients ?? this.clients, i.coverage && (this.coverage = i.coverage), this.tickSeconds = i.tick_seconds ?? this.tickSeconds, i.health && (this.health = i.health, this.healthVersion += 1), i.thresholds && (this.thresholds = i.thresholds, Ak(i.thresholds));
    const l = this.lastTickAt;
    for (const [r, f] of Object.entries(i.snapshots ?? {})) {
      const d = this.slice(r);
      d.snapshot = f;
      const h = i.series?.[r] ?? {};
      for (const [y, x] of Object.entries(h)) {
        const v = d.history.get(y);
        v ? v[v.length - 1]?.[0] !== x[0] && (v.push(x), v.length > n1 && v.splice(0, v.length - n1)) : d.history.set(y, [x]);
      }
      d.latest = h;
      const m = l - this.windowSeconds;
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
    for (const l of Object.values(this.slices)) {
      for (const [r, f] of l.history)
        f.length && f[0][0] < i && l.history.set(r, f.filter((d) => d[0] >= i));
      l.version += 1;
    }
  }
  recomputeSummaries() {
    for (const i of Object.values(this.slices)) {
      const l = {};
      for (const [r, f] of i.history) {
        if (!f.length) continue;
        let d = 1 / 0, h = -1 / 0, m = 0;
        for (const y of f)
          y[1] < d && (d = y[1]), y[1] > h && (h = y[1]), m += y[1];
        l[r] = {
          min: d,
          max: h,
          avg: m / f.length,
          last: f[f.length - 1][1],
          samples: f.length
        };
      }
      i.summary = l, i.version += 1;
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
  series(i, l) {
    return this.slice(i).history.get(l) ?? [];
  }
  keys(i) {
    return Array.from(this.slice(i).history.keys());
  }
}
const lt = new qk();
function Ss() {
  return O.useSyncExternalStore(
    lt.subscribe,
    () => lt.linkVersion + (lt.lastTickAt ? 1 : 0),
    () => lt.linkVersion + (lt.lastTickAt ? 1 : 0)
  ), {
    status: lt.link,
    tickSeconds: lt.tickSeconds,
    clients: lt.clients,
    coverage: lt.coverage,
    lastTickAt: lt.lastTickAt,
    windowSeconds: lt.windowSeconds,
    historySeconds: lt.historySeconds,
    backfillSeconds: lt.backfillSeconds,
    resolution: lt.resolution,
    coarseSeconds: lt.coarseSeconds
  };
}
function ln(a) {
  return O.useSyncExternalStore(
    lt.subscribe,
    () => a ? lt.slice(a).version : 0,
    () => a ? lt.slice(a).version : 0
  ), a ? { ...lt.slice(a), nodeId: a } : { snapshot: null, history: /* @__PURE__ */ new Map(), latest: {}, summary: {}, version: 0, nodeId: null };
}
function wn(a, i) {
  const r = ln(a).snapshot?.sections?.[i];
  return r || {
    status: "unavailable",
    source: "none",
    message: "waiting for the first telemetry frame",
    data: {},
    attempted: []
  };
}
function Yk(a) {
  const i = ln(a);
  i.version;
  const l = a ? lt.health[a]?.alerts ?? i.snapshot?.alerts ?? [] : [];
  return { severity: l.reduce((f, d) => {
    const h = { ok: 0, warn: 1, crit: 2 };
    return h[d.severity] > h[f] ? d.severity : f;
  }, "ok"), alerts: l, age_seconds: a ? lt.health[a]?.age_seconds ?? 0 : 0 };
}
function gb() {
  return O.useSyncExternalStore(
    lt.subscribe,
    () => lt.healthVersion,
    () => lt.healthVersion
  ), lt.health;
}
function Gk() {
  return O.useCallback((a) => lt.setWindow(a), []);
}
function Xk({ nodeId: a }) {
  const i = wn(a, "system"), l = ln(a);
  l.version;
  const r = lt.series(a, "cpu.util"), f = lt.series(a, "memory.used_gb"), d = l.summary["memory.used_gb"], h = i.data?.cores ?? [], m = i.data?.memory, y = i.data?.swap, x = Ll(i.data?.cpu_load_percent), v = _k(m?.percent);
  return /* @__PURE__ */ u.jsxs(sn, { span: "wp-span-6", id: "card-host", delay: 0.02, children: [
    /* @__PURE__ */ u.jsx(
      yi,
      {
        title: "System — CPU, Memory & Load",
        icon: /* @__PURE__ */ u.jsx(Ts, { size: 17 }),
        kicker: i.status === "ok" ? `${i.data.hostname} · ${i.data.transport}` : "host telemetry",
        right: /* @__PURE__ */ u.jsx(
          Jt,
          {
            tone: i.status === "ok" ? "live" : "idle",
            text: i.status === "ok" ? `LIVE ${pt(i.data?.cpu_load_percent, 0)}% CPU` : la(i.status, i.reason),
            pulse: i.status === "ok"
          }
        )
      }
    ),
    i.status !== "ok" && /* @__PURE__ */ u.jsx(xi, { status: i.status, source: i.source, message: i.message, attempted: i.attempted, reason: i.reason }),
    i.status === "ok" && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsxs("div", { className: "wp-col wp-col--2 gap-4", children: [
        /* @__PURE__ */ u.jsx(
          eh,
          {
            value: pt(i.data.cpu_load_percent, 1),
            unit: "%",
            label: "CPU load avg",
            tone: x,
            hint: `load ${i.data.loadavg?.join(" / ") ?? "—"}`
          }
        ),
        /* @__PURE__ */ u.jsx(
          eh,
          {
            value: m ? (m.used / 1e9).toFixed(1) : "—",
            unit: `of ${m && m.total ? (m.total / 1e9).toFixed(0) : "—"} GB`,
            label: "RAM in use",
            tone: v,
            hint: ys(m?.percent, 1)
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
          /* @__PURE__ */ u.jsx(bn, { points: r, tone: x, height: 54 })
        ] }),
        /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3", children: [
          /* @__PURE__ */ u.jsxs("div", { className: "mb-1.5 flex items-baseline justify-between", children: [
            /* @__PURE__ */ u.jsx("span", { className: "label", children: "RAM used (GB) · rolling window" }),
            /* @__PURE__ */ u.jsx("span", { className: "num text-[0.7rem] font-bold ink-3", children: d ? `avg ${pt(d.avg, 1)} · max ${pt(d.max, 1)}` : "buffering…" })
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
                    background: `linear-gradient(180deg, ${Ll(g.load) === "ok" ? "var(--c-ok)" : Ll(g.load) === "warn" ? "var(--c-warn)" : "var(--c-crit)"}, color-mix(in oklab, var(--c-live) 70%, transparent))`
                  }
                }
              ) }),
              /* @__PURE__ */ u.jsx("span", { className: "num text-[0.55rem] font-bold ink-3", children: g.id })
            ] }, g.id))
          }
        )
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "mt-5 wp-col wp-col--4 gap-3", children: [
        /* @__PURE__ */ u.jsx(Oo, { icon: /* @__PURE__ */ u.jsx(gT, { size: 14 }), label: "Swap", value: ys(y?.percent, 1), sub: Ha(y?.used ?? 0, 0) }),
        /* @__PURE__ */ u.jsx(Oo, { icon: /* @__PURE__ */ u.jsx(gn, { size: 14 }), label: "Uptime", value: i.data.uptime_pretty, sub: `boot ${As(i.data.boot_time)}` }),
        /* @__PURE__ */ u.jsx(Oo, { icon: /* @__PURE__ */ u.jsx(lT, { size: 14 }), label: "Kernel", value: i.data.kernel, sub: i.data.arch }),
        /* @__PURE__ */ u.jsx(Oo, { icon: /* @__PURE__ */ u.jsx(lh, { size: 14 }), label: "Procs", value: String(i.data.process_count), sub: `idle ${ys(i.data.cpu_breakdown?.idle, 0)}` })
      ] })
    ] })
  ] });
}
function $k({ nodeId: a }) {
  const i = wn(a, "system");
  ln(a).version;
  const r = i.data?.zfs;
  return /* @__PURE__ */ u.jsxs(sn, { span: "wp-span-12", id: "card-zfs", delay: 0.07, children: [
    /* @__PURE__ */ u.jsx(
      yi,
      {
        title: "ZFS Storage",
        icon: /* @__PURE__ */ u.jsx(tT, { size: 17 }),
        kicker: i.status === "ok" ? `${(r?.pools ?? []).length} pool${(r?.pools ?? []).length === 1 ? "" : "s"} · ${r?.source || "no pool source"}` : "zpool / block device",
        right: /* @__PURE__ */ u.jsx(
          Jt,
          {
            tone: i.status === "ok" ? "live" : "idle",
            text: i.status === "ok" ? `${(r?.pools ?? []).length} pools` : la(i.status, i.reason),
            pulse: i.status === "ok"
          }
        )
      }
    ),
    i.status !== "ok" && /* @__PURE__ */ u.jsx(xi, { status: i.status, source: i.source, message: i.message, attempted: i.attempted, reason: i.reason }),
    i.status === "ok" && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsxs("div", { className: "space-y-2.5", children: [
        (r?.pools ?? []).map((f) => /* @__PURE__ */ u.jsx(Zk, { pool: f, arc: r?.arc }, f.name)),
        !r?.pools?.length && /* @__PURE__ */ u.jsxs("p", { className: "rounded-[14px] p-3 text-[0.78rem] font-bold ink-3 neu-inset", children: [
          "No ZFS pools reported by ",
          i.attempted.join(", ") || "the collector"
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "mt-5 wp-col wp-col--2 gap-2", children: [
        (i.data?.nvme ?? []).map((f) => /* @__PURE__ */ u.jsxs("div", { className: "neu-tile flex items-center gap-3 p-3", children: [
          /* @__PURE__ */ u.jsx(v1, { size: 16, className: "shrink-0 ink-2" }),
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
              ys(f.percent, 0),
              " of ",
              Ha(f.total, 0)
            ] })
          ] }),
          /* @__PURE__ */ u.jsx("div", { className: "mt-2", children: /* @__PURE__ */ u.jsx(qa, { value: f.percent, tone: hb(f.percent), height: 6 }) }),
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
function Zk({ pool: a, arc: i }) {
  const l = a.health?.toUpperCase() === "ONLINE" ? "ok" : a.health?.toUpperCase() === "DEGRADED" ? "warn" : "crit", r = a.cap_percent ?? Number(String(a.cap ?? "").replace("%", "")), f = i ?? {}, d = a.io ?? {}, h = d.ops !== void 0 ? Number(d.ops) : null;
  return /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3.5", children: [
    /* @__PURE__ */ u.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsx(Jt, { tone: l, text: a.health || "UNKNOWN" }),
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
    /* @__PURE__ */ u.jsx("div", { className: "mt-2.5", children: /* @__PURE__ */ u.jsx(qa, { value: Number.isFinite(r) ? r : 0, tone: hb(r), height: 7 }) }),
    /* @__PURE__ */ u.jsxs("div", { className: "mt-2 flex flex-wrap items-center justify-between gap-2", children: [
      /* @__PURE__ */ u.jsxs("p", { className: "num text-[0.65rem] font-bold ink-3", children: [
        a.mountpoint ? `mount ${a.mountpoint} · ` : "",
        h !== null ? `${h} pool ops · ` : "",
        f.size ? `ARC ${Ha(f.size, 0)} (${ys(f.percent, 0)} of cache)` : "ARC n/a"
      ] }),
      a.kstat_state && /* @__PURE__ */ u.jsxs("span", { className: "label", children: [
        "kstat: ",
        a.kstat_state
      ] })
    ] })
  ] });
}
function Oo({
  icon: a,
  label: i,
  value: l,
  sub: r
}) {
  return /* @__PURE__ */ u.jsxs("div", { className: "neu-tile p-3", children: [
    /* @__PURE__ */ u.jsxs("span", { className: "mb-1.5 flex items-center gap-1.5 label", children: [
      a,
      i
    ] }),
    /* @__PURE__ */ u.jsx("p", { className: "truncate text-[0.85rem] font-extrabold", children: l }),
    r && /* @__PURE__ */ u.jsx("p", { className: "num mt-0.5 truncate text-[0.65rem] font-bold ink-3", children: r })
  ] });
}
function Kk({ nodeId: a }) {
  const i = wn(
    a,
    "thermals"
  );
  ln(a).version;
  const d = [...(i.data?.sensors ?? []).filter((m) => m.temp_c !== null && m.temp_c !== void 0)].sort((m, y) => (y.temp_c ?? 0) - (m.temp_c ?? 0)), h = [
    { key: "cpu_package", label: "CPU package", icon: /* @__PURE__ */ u.jsx(lh, { size: 13 }) },
    { key: "vrm", label: "VRM", icon: /* @__PURE__ */ u.jsx(vs, {}) },
    { key: "motherboard", label: "Motherboard", icon: /* @__PURE__ */ u.jsx(Ts, { size: 13 }) },
    { key: "nvme", label: "NVMe SSD", icon: /* @__PURE__ */ u.jsx(v1, { size: 13 }) }
  ];
  return /* @__PURE__ */ u.jsxs(sn, { span: "wp-span-6", id: "card-thermals", delay: 0.06, children: [
    /* @__PURE__ */ u.jsx(
      yi,
      {
        title: "Component & GPU Thermals",
        icon: /* @__PURE__ */ u.jsx(ZT, { size: 17 }),
        kicker: i.status === "ok" ? `${i.data.chips?.length ?? 0} sensor groups · ${i.source}` : "lm-sensors / hwmon",
        right: /* @__PURE__ */ u.jsx(
          Jt,
          {
            tone: sa(i.data?.peaks?.cpu_package ?? null),
            text: i.status === "ok" ? `MAX ${pt(d.length ? Math.max(...d.map((m) => m.temp_c ?? 0)) : null, 1)}°C` : la(i.status, i.reason),
            pulse: i.status === "ok"
          }
        )
      }
    ),
    i.status !== "ok" && /* @__PURE__ */ u.jsx(xi, { status: i.status, source: i.source, message: i.message, attempted: i.attempted, reason: i.reason }),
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
              children: x === null ? "—" : `${pt(x, 1)}°`
            }
          ),
          /* @__PURE__ */ u.jsx("span", { className: "num text-[0.62rem] font-bold ink-3", children: y.length ? `${y.length} sensor${y.length > 1 ? "s" : ""}` : "no sensor" })
        ] }, m.key);
      }) }),
      /* @__PURE__ */ u.jsx("div", { className: "mt-4 wp-col wp-col--2 gap-2", children: d.slice(0, 9).map((m) => {
        const y = lt.series(a, `thermal.${a1(m.chip)}.${a1(m.label)}`), x = zk(m.temp_c, m.high_c, m.critical_c);
        return /* @__PURE__ */ u.jsxs("div", { className: "neu-tile grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3", children: [
          /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ u.jsx("p", { className: "truncate text-[0.78rem] font-extrabold", children: m.label }),
            /* @__PURE__ */ u.jsxs("p", { className: "num truncate text-[0.65rem] font-bold ink-3", children: [
              m.category,
              m.high_c ? ` · high ${pt(m.high_c, 0)}°` : "",
              m.critical_c ? ` · crit ${pt(m.critical_c, 0)}°` : "",
              y.length ? ` · ${y.length} pts` : ""
            ] })
          ] }),
          /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-3", children: [
            "/* the sparkline is counter-text: it disappears on a surface too narrow to show it beside the reading */",
            /* @__PURE__ */ u.jsx(bn, { points: y, tone: x, height: 30, className: "wp-hide-narrow w-24" }),
            /* @__PURE__ */ u.jsxs("span", { className: "kpi text-right text-[1.05rem]", style: { color: `var(--c-${x})` }, children: [
              pt(m.temp_c, 1),
              "°"
            ] })
          ] })
        ] }, `${m.chip}-${m.label}`);
      }) }),
      i.message && /* @__PURE__ */ u.jsx("p", { className: "mt-3 text-[0.7rem] font-bold ink-3", children: i.message })
    ] })
  ] });
}
function a1(a) {
  return (a || "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 64);
}
function Qk({ nodeId: a }) {
  const i = wn(a, "gpus");
  ln(a).version;
  const r = i.data?.gpus ?? [], f = i.data?.count ?? r.length, d = r.filter((m) => m.temp_c !== null && m.temp_c !== void 0), h = i.status === "ok";
  return /* @__PURE__ */ u.jsxs(sn, { span: "wp-span-12", id: "card-gpu", delay: 0.08, children: [
    /* @__PURE__ */ u.jsx(
      yi,
      {
        title: "GPU Farm Thermals & Utilisation",
        icon: /* @__PURE__ */ u.jsx(ZS, { size: 17 }),
        kicker: h ? `${f} × ${r[0]?.name ?? "GPU"} · ${i.source}` : "nvidia-smi / NVML",
        right: /* @__PURE__ */ u.jsx(
          Jt,
          {
            tone: d.length ? sa(Math.max(...d.map((m) => m.temp_c ?? 0))) : "idle",
            text: h ? `${f} LIVE` : la(i.status, i.reason),
            pulse: h
          }
        )
      }
    ),
    !h && /* @__PURE__ */ u.jsx(xi, { status: i.status, source: i.source, message: i.message, attempted: i.attempted, reason: i.reason }),
    h && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsxs("div", { className: "wp-col wp-col--3 gap-3", children: [
        d.length === 0 ? /* @__PURE__ */ u.jsxs("div", { className: "neu-inset flex h-full flex-col justify-center gap-2 p-4", children: [
          /* @__PURE__ */ u.jsx("span", { className: "label", children: "no live GPU counters" }),
          /* @__PURE__ */ u.jsxs("p", { className: "text-[0.8rem] font-extrabold", style: { color: "var(--c-warn)" }, children: [
            r.length,
            " GPUs identified"
          ] }),
          /* @__PURE__ */ u.jsxs("p", { className: "text-[0.7rem] font-bold ink-3", children: [
            "temperature, VRAM, wattage and fan need ",
            /* @__PURE__ */ u.jsx("span", { className: "font-mono", children: "nvidia-smi" }),
            " (or NVML access) on the machine that owns the devices — run the host-agent there and they appear automatically."
          ] })
        ] }) : /* @__PURE__ */ u.jsx(
          pb,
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
              /* @__PURE__ */ u.jsx(vs, { size: 12 }),
              " total draw"
            ] }),
            /* @__PURE__ */ u.jsxs("span", { className: "kpi ink-live", style: { fontSize: "var(--wp-kpi-size, 1.5rem)" }, children: [
              pt(i.data.total_power_w, 1),
              /* @__PURE__ */ u.jsx("span", { className: "ml-1 text-[0.7rem] font-bold ink-3", children: "W" })
            ] }),
            /* @__PURE__ */ u.jsx(bn, { points: lt.series(a, "gpu.total_power_w"), tone: "live", height: 34, min: 0 })
          ] }),
          /* @__PURE__ */ u.jsxs("div", { className: "neu-inset flex flex-col justify-center gap-1 p-3", children: [
            /* @__PURE__ */ u.jsxs("span", { className: "label flex items-center gap-1.5", children: [
              /* @__PURE__ */ u.jsx(lh, { size: 12 }),
              " avg utilisation"
            ] }),
            /* @__PURE__ */ u.jsxs("span", { className: "kpi ink-ok", style: { fontSize: "var(--wp-kpi-size, 1.5rem)" }, children: [
              pt(i.data.avg_util_percent, 1),
              /* @__PURE__ */ u.jsx("span", { className: "ml-1 text-[0.7rem] font-bold ink-3", children: "%" })
            ] }),
            /* @__PURE__ */ u.jsx(bn, { points: lt.series(a, "gpu.avg_util"), tone: "ok", height: 34, min: 0, max: 100 })
          ] }),
          /* @__PURE__ */ u.jsx("div", { className: "wp-span-2", children: /* @__PURE__ */ u.jsx(
            eh,
            {
              value: `${d.length}/${r.length}`,
              unit: "with counters",
              label: i.message ? `notice: ${i.message}` : "temperature, VRAM, wattage, fan and util streaming",
              tone: d.length ? "ok" : "warn"
            }
          ) })
        ] })
      ] }),
      /* @__PURE__ */ u.jsx("div", { className: "mt-5 space-y-3", children: r.map((m) => /* @__PURE__ */ u.jsx(Pk, { gpu: m, nodeId: a }, m.index)) })
    ] })
  ] });
}
function Pk({ gpu: a, nodeId: i }) {
  const l = a.index, r = lt.series(i, `gpu.${l}.temp_c`), f = lt.series(i, `gpu.${l}.util`), d = lt.series(i, `gpu.${l}.power_w`), h = lt.slice(i).summary, m = a.temp_c !== null && a.temp_c !== void 0, y = sa(a.temp_c);
  return /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-4", children: [
    /* @__PURE__ */ u.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsxs("span", { className: "num rounded-full px-2 py-0.5 text-[0.62rem] font-extrabold neu-tile", children: [
          "GPU ",
          l
        ] }),
        /* @__PURE__ */ u.jsx("span", { className: "text-[0.82rem] font-extrabold", children: a.name }),
        a.source && /* @__PURE__ */ u.jsx("span", { className: "label", children: a.source })
      ] }),
      /* @__PURE__ */ u.jsx("div", { className: "flex items-center gap-3", children: m ? /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
        /* @__PURE__ */ u.jsxs("span", { className: "kpi text-[1.15rem]", style: { color: `var(--c-${y})` }, children: [
          pt(a.temp_c, 0),
          "°C"
        ] }),
        a.fan_percent !== null && a.fan_percent !== void 0 && /* @__PURE__ */ u.jsxs("span", { className: "flex items-center gap-1 num text-[0.7rem] font-bold ink-3", children: [
          /* @__PURE__ */ u.jsx(g1, { size: 12 }),
          " ",
          pt(a.fan_percent, 0),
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
            tone: Ll(a.util_percent),
            height: 7,
            label: "util",
            right: `${pt(a.util_percent, 0)}%`
          }
        ),
        /* @__PURE__ */ u.jsx("div", { className: "mt-2", children: /* @__PURE__ */ u.jsx(
          qa,
          {
            value: a.mem_percent ?? 0,
            tone: Mk(a.mem_percent),
            height: 7,
            label: `VRAM ${pt(a.mem_used_mib, 0)} / ${pt(a.mem_total_mib, 0)} MiB`,
            right: ys(a.mem_percent, 0)
          }
        ) }),
        /* @__PURE__ */ u.jsxs("p", { className: "num mt-2 text-[0.65rem] font-bold ink-3", children: [
          a.power_w !== null ? `${pt(a.power_w, 1)} W${a.power_limit_w ? ` / ${pt(a.power_limit_w, 0)} W cap` : ""}` : "power n/a",
          a.sm_clock_mhz ? ` · ${pt(a.sm_clock_mhz, 0)} MHz` : "",
          a.sm_clock_max_mhz ? " max" : "",
          a.mem_temp_c ? ` · mem ${pt(a.mem_temp_c, 0)}°C` : "",
          a.pcie_gen ? ` · PCIe gen${pt(a.pcie_gen, 0)}×${pt(a.pcie_width, 0)}` : ""
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "wp-span-2 wp-col wp-col--3 gap-2", children: [
        /* @__PURE__ */ u.jsx(xd, { label: "temp °C", points: r, tone: y, latest: a.temp_c }),
        /* @__PURE__ */ u.jsx(xd, { label: "util %", points: f, tone: Ll(a.util_percent), latest: a.util_percent }),
        /* @__PURE__ */ u.jsx(xd, { label: "power W", points: d, tone: Ck(a.power_w), latest: a.power_w })
      ] })
    ] }) : /* @__PURE__ */ u.jsxs("p", { className: "num mt-2 break-all text-[0.68rem] font-bold ink-3", children: [
      a.bus ? `PCIe ${a.bus}` : "",
      a.pcie_gen ? ` · gen${pt(a.pcie_gen, 0)}x${pt(a.pcie_width ?? 0, 0)}` : "",
      a.uuid ? ` · ${a.uuid}` : "",
      a.driver_version ? ` · driver ${a.driver_version}` : "",
      a.power_state ? ` · ${a.power_state}` : "",
      h[`gpu.${l}.temp_c`] ? " · counters streaming" : ""
    ] })
  ] });
}
function xd({
  label: a,
  points: i,
  tone: l,
  latest: r
}) {
  return /* @__PURE__ */ u.jsxs("div", { className: "neu-tile p-2", children: [
    /* @__PURE__ */ u.jsxs("div", { className: "flex items-baseline justify-between", children: [
      /* @__PURE__ */ u.jsx("span", { className: "label", children: a }),
      /* @__PURE__ */ u.jsx("span", { className: "num text-[0.72rem] font-extrabold", children: pt(r, 0) })
    ] }),
    /* @__PURE__ */ u.jsx(bn, { points: i, tone: l, height: 30, className: "mt-1" })
  ] });
}
function Jk({ nodeId: a }) {
  const i = wn(a, "bmc");
  ln(a).version;
  const r = i.data, f = r?.fans ?? [], d = r?.temperatures ?? [], h = r?.power ?? [], m = r?.summary, y = m?.health === "critical" ? "crit" : m?.health === "warning" ? "warn" : m ? "ok" : "idle";
  return /* @__PURE__ */ u.jsxs(sn, { span: "wp-span-4", id: "card-bmc", delay: 0.1, children: [
    /* @__PURE__ */ u.jsx(
      yi,
      {
        title: "BMC / IPMI Hardware Health",
        icon: /* @__PURE__ */ u.jsx(Fk, {}),
        kicker: i.status === "ok" ? `${i.source} · ${r.config?.host || r.config?.redfish_url || ""}` : "ipmitool / Redfish",
        right: /* @__PURE__ */ u.jsx(Jt, { tone: y, text: i.status === "ok" ? (m?.health ?? "ok").toUpperCase() : la(i.status, i.reason), pulse: i.status === "ok" })
      }
    ),
    i.status !== "ok" && /* @__PURE__ */ u.jsx(xi, { status: i.status, source: i.source, message: i.message, attempted: i.attempted, reason: i.reason }),
    i.status === "ok" && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsxs("div", { className: "wp-col wp-col--2 gap-3", children: [
        /* @__PURE__ */ u.jsx(
          pb,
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
              /* @__PURE__ */ u.jsx(vs, { size: 12 }),
              " system power"
            ] }),
            /* @__PURE__ */ u.jsxs("p", { className: "kpi mt-1 text-[1.3rem] ink-live", children: [
              m?.power_total_w ? pt(m.power_total_w, 0) : "—",
              /* @__PURE__ */ u.jsx("span", { className: "ml-1 text-[0.68rem] font-bold ink-3", children: "W" })
            ] }),
            /* @__PURE__ */ u.jsx(bn, { points: lt.series(a, "bmc.power_total_w"), tone: "live", height: 26, min: 0 })
          ] }),
          /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3", children: [
            /* @__PURE__ */ u.jsxs("span", { className: "label flex items-center gap-1.5", children: [
              /* @__PURE__ */ u.jsx(g1, { size: 12 }),
              " fan floor"
            ] }),
            /* @__PURE__ */ u.jsxs("p", { className: "kpi mt-1 text-[1.3rem] ink-ok", children: [
              m?.fan_min_rpm ? pt(m.fan_min_rpm, 0) : "—",
              /* @__PURE__ */ u.jsx("span", { className: "ml-1 text-[0.68rem] font-bold ink-3", children: "RPM" })
            ] }),
            /* @__PURE__ */ u.jsx(bn, { points: lt.series(a, "bmc.fan_min_rpm"), tone: "ok", height: 26, min: 0 })
          ] })
        ] })
      ] }),
      f.length > 0 && /* @__PURE__ */ u.jsxs("div", { className: "mt-4", children: [
        /* @__PURE__ */ u.jsx("span", { className: "label", children: "Fan rails (live RPM)" }),
        /* @__PURE__ */ u.jsx("div", { className: "wp-col wp-col--2to3 mt-2 gap-2", children: f.slice(0, 12).map((x) => {
          const v = lt.series(a, `bmc.fan.${i1(x.name)}.rpm`), g = Math.max(3e3, ...f.map((w) => w.value ?? 0));
          return /* @__PURE__ */ u.jsxs("div", { className: "neu-tile p-2.5", children: [
            /* @__PURE__ */ u.jsxs("div", { className: "flex items-baseline justify-between gap-1", children: [
              /* @__PURE__ */ u.jsx("span", { className: "truncate text-[0.68rem] font-extrabold", children: x.name }),
              /* @__PURE__ */ u.jsx("span", { className: "num text-[0.72rem] font-extrabold", children: x.value === null ? "—" : pt(x.value, 0) })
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
            /* @__PURE__ */ u.jsx(bn, { points: lt.series(a, `bmc.temp.${i1(x.name)}.c`), tone: sa(x.value), height: 22, className: "w-20" }),
            /* @__PURE__ */ u.jsx("span", { className: "kpi w-14 text-right text-[0.95rem]", style: { color: `var(--c-${sa(x.value)})` }, children: x.value === null ? "—" : pt(x.value, 1) })
          ] })
        ] }, x.name)) })
      ] }),
      h.length > 0 && /* @__PURE__ */ u.jsx("div", { className: "wp-col wp-col--2to3 mt-4 gap-2", children: h.slice(0, 6).map((x) => /* @__PURE__ */ u.jsxs("div", { className: "neu-tile p-2.5", children: [
        /* @__PURE__ */ u.jsx("span", { className: "label truncate", children: x.name }),
        /* @__PURE__ */ u.jsxs("p", { className: "kpi mt-1 text-[1rem]", children: [
          x.value === null ? x.raw : pt(x.value, 0),
          /* @__PURE__ */ u.jsx("span", { className: "ml-1 text-[0.62rem] font-bold ink-3", children: x.unit })
        ] })
      ] }, x.name)) }),
      Object.keys(r.health ?? {}).length > 0 && /* @__PURE__ */ u.jsx("div", { className: "mt-4 flex flex-wrap gap-1.5", children: Object.entries(r.health ?? {}).filter(([, x]) => x).slice(0, 8).map(([x, v]) => /* @__PURE__ */ u.jsxs("span", { className: "num rounded-full neu-tile px-2.5 py-1 text-[0.62rem] font-bold", children: [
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
function Fk() {
  return /* @__PURE__ */ u.jsxs("svg", { width: "17", height: "17", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ u.jsx("path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }),
    /* @__PURE__ */ u.jsx("path", { d: "M9 12h2l1-3 2 6 1-3h2" })
  ] });
}
function i1(a) {
  return (a || "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 64);
}
function qh() {
  const i = globalThis.__WP_TRANSPORT__?.origin;
  return typeof i == "string" && /^https?:\/\//.test(i) ? i.replace(/\/+$/, "") : location.origin;
}
function Wk(a, i, l = []) {
  const r = a.startsWith("https:") ? "wss" : "ws", f = new URL(a).host, d = `window=${i}${l.length ? `&nodes=${l.join(",")}` : ""}`;
  return `${r}://${f}/ws/telemetry?${d}`;
}
function Ik({ nodeIds: a, windowSeconds: i }) {
  const l = O.useRef(null), r = O.useRef(0), f = a.join(",") + "|" + i;
  return O.useEffect(() => {
    let d = !1;
    const h = () => {
      if (d) return;
      lt.setLink(r.current ? "reconnecting" : "connecting");
      const m = Wk(qh(), i, a), y = new WebSocket(m);
      l.current = y, y.onopen = () => {
        r.current = 0, lt.setLink("open");
      }, y.onmessage = (x) => {
        let v;
        try {
          v = JSON.parse(x.data);
        } catch {
          return;
        }
        v.type === "hello" ? lt.applyHello(v.data) : v.type === "tick" && lt.applyTick(v.data);
      }, y.onclose = () => {
        if (d) return;
        lt.setLink("reconnecting"), r.current += 1;
        const x = Math.min(8e3, 600 * r.current);
        setTimeout(h, x);
      }, y.onerror = () => y.close();
    };
    return h(), lt.startStalenessTimer(), () => {
      d = !0, l.current?.close();
    };
  }, [f]), l;
}
const nh = "wp.admin.token";
function vb() {
  try {
    return sessionStorage.getItem(nh);
  } catch {
    return null;
  }
}
function s1(a) {
  try {
    a ? sessionStorage.setItem(nh, a) : sessionStorage.removeItem(nh);
  } catch {
  }
}
async function vn(a, i) {
  const l = vb(), r = {};
  new Headers(i?.headers ?? void 0).forEach((m, y) => {
    r[y] = m;
  }), r["content-type"] ??= "application/json", l && (r["x-admin-token"] = l);
  const f = await fetch(`${qh()}${a}`, { ...i, headers: r }), d = await f.text();
  let h = null;
  try {
    h = d ? JSON.parse(d) : null;
  } catch {
    h = { detail: d };
  }
  if (!f.ok) {
    const m = h?.detail, y = typeof m == "string" ? m : m ? JSON.stringify(m) : `HTTP ${f.status}`;
    throw new yb(f.status, y);
  }
  return h;
}
class yb extends Error {
  status;
  needsAdmin;
  constructor(i, l) {
    super(l), this.status = i, this.needsAdmin = i === 401 || i === 403 && /(admin|WP_ADMIN_TOKEN)/i.test(l);
  }
}
const tA = [
  { action: "start", label: "Start", icon: /* @__PURE__ */ u.jsx(TT, { size: 12 }), tone: "var(--c-ok)" },
  { action: "restart", label: "Restart", icon: /* @__PURE__ */ u.jsx(Yl, { size: 12 }), tone: "var(--c-live)" },
  { action: "stop", label: "Stop", icon: /* @__PURE__ */ u.jsx(HT, { size: 12 }), tone: "var(--c-crit)" },
  { action: "snapshot", label: "Snap", icon: /* @__PURE__ */ u.jsx(GT, { size: 12 }), tone: "var(--c-warn)" }
];
function eA({
  nodeId: a,
  nodeMode: i,
  onRefresh: l
}) {
  const r = wn(a, "incus");
  ln(a).version;
  const [d, h] = O.useState(null), [m, y] = O.useState(null), x = r.data?.instances ?? [], v = r.data?.summary, g = i === "agent_push" || i === "agent_poll";
  async function w(T, A) {
    const k = `${T.name}:${A}`;
    h(k), y(null);
    try {
      const C = await vn(`/api/incus/${a}/${T.name}/${A}`, {
        method: "POST",
        body: "{}"
      });
      y({ ok: !0, text: `${A} ${T.name} — ${C.output.slice(0, 90)}` });
    } catch (C) {
      y({ ok: !1, text: `${A} ${T.name}: ${C.message}` });
    } finally {
      h(null), l?.(), setTimeout(() => y(null), 6e3);
    }
  }
  return /* @__PURE__ */ u.jsxs(sn, { span: "wp-span-8", id: "card-incus", delay: 0.05, children: [
    /* @__PURE__ */ u.jsx(
      yi,
      {
        title: "Incus Containers & Virtual Machines",
        icon: /* @__PURE__ */ u.jsx(XS, { size: 17 }),
        kicker: r.status === "ok" ? `${v.total ?? x.length} instances · ${v.running ?? 0} running · ${v.snapshots ?? 0} snapshots · ${r.source}` : "incus list --format=json",
        right: /* @__PURE__ */ u.jsx(
          Jt,
          {
            tone: r.status === "ok" ? "live" : "idle",
            text: r.status === "ok" ? `${v.running ?? 0}/${v.total ?? x.length} UP` : la(r.status, r.reason),
            pulse: r.status === "ok"
          }
        )
      }
    ),
    r.status !== "ok" && /* @__PURE__ */ u.jsx(xi, { status: r.status, source: r.source, message: r.message, attempted: r.attempted, reason: r.reason }),
    r.status === "ok" && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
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
        /* @__PURE__ */ u.jsx(jd, { size: 14, className: "mt-0.5 shrink-0", style: { color: "var(--c-warn)" } }),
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
        const A = lt.series(a, `incus.${l1(T.name)}.mem_bytes`), k = lt.series(a, `incus.${l1(T.name)}.cpu_seconds`), C = nA(T.limits_memory), V = (T.status ?? "UNKNOWN").toUpperCase(), q = V === "RUNNING";
        return /* @__PURE__ */ u.jsxs(
          Tn.div,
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
                /* @__PURE__ */ u.jsx(Jt, { tone: q ? "ok" : "idle", text: V, pulse: q })
              ] }),
              /* @__PURE__ */ u.jsxs("div", { className: "flex flex-wrap gap-1.5", children: [
                (T.ipv4 ?? []).slice(0, 2).map((L) => /* @__PURE__ */ u.jsxs("span", { className: "num rounded-full neu-tile px-2 py-0.5 text-[0.62rem] font-bold", children: [
                  "v4 ",
                  L
                ] }, L)),
                (T.ipv6 ?? []).slice(0, 1).map((L) => /* @__PURE__ */ u.jsxs("span", { className: "num truncate rounded-full neu-tile px-2 py-0.5 text-[0.62rem] font-bold", children: [
                  "v6 ",
                  L.slice(0, 18),
                  "…"
                ] }, L)),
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
                      max: C ?? Math.max(1, ...A.map((L) => L[1])) * 1.2,
                      tone: q ? "live" : "idle",
                      height: 6,
                      label: "live memory",
                      right: T.memory_usage_bytes === null ? "n/a" : Ha(T.memory_usage_bytes, 1)
                    }
                  ),
                  /* @__PURE__ */ u.jsxs("p", { className: "num mt-1.5 text-[0.62rem] font-bold ink-3", children: [
                    T.limits_memory ? `limit ${T.limits_memory}` : "no memory limit",
                    T.cpu_seconds !== null && T.cpu_seconds !== void 0 ? ` · cpu ${pt(T.cpu_seconds / 1e9, 1)}s` : ""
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
                /* @__PURE__ */ u.jsx("div", { className: "flex gap-1.5", children: tA.map((L) => {
                  const H = g || d !== null || L.action === "start" && q || (L.action === "stop" || L.action === "restart") && !q;
                  return /* @__PURE__ */ u.jsxs(
                    "button",
                    {
                      disabled: H,
                      onClick: () => w(T, L.action),
                      className: "neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem] font-extrabold",
                      style: { color: H ? "var(--ink-3)" : L.tone },
                      children: [
                        d === `${T.name}:${L.action}` ? /* @__PURE__ */ u.jsx(Yl, { size: 12, className: "spin-slow" }) : L.icon,
                        L.label
                      ]
                    },
                    L.action
                  );
                }) }),
                /* @__PURE__ */ u.jsxs("span", { className: "num text-[0.62rem] font-bold ink-3", children: [
                  k.length ? `Δcpu ${pt((k[k.length - 1]?.[1] ?? 0) / 1e9, 1)}s` : "",
                  T.created_at ? ` · created ${T.created_at.slice(0, 10)}` : ""
                ] })
              ] })
            ]
          },
          T.name
        );
      }) }),
      /* @__PURE__ */ u.jsx(Lh, { children: m && /* @__PURE__ */ u.jsxs(
        Tn.div,
        {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: 12 },
          className: "mt-4 flex items-center gap-2 rounded-[16px] p-3 text-[0.75rem] font-extrabold neu-tile",
          style: { color: m.ok ? "var(--c-ok)" : "var(--c-crit)" },
          children: [
            m.ok ? /* @__PURE__ */ u.jsx(p1, { size: 14 }) : /* @__PURE__ */ u.jsx(jd, { size: 14 }),
            /* @__PURE__ */ u.jsx("span", { className: "min-w-0 break-words", style: { color: "var(--ink-2)" }, children: m.text })
          ]
        }
      ) })
    ] })
  ] });
}
function Do({ label: a, value: i, tone: l }) {
  return /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3", children: [
    /* @__PURE__ */ u.jsx("p", { className: "kpi text-[1.15rem]", style: { color: l }, children: i }),
    /* @__PURE__ */ u.jsx("p", { className: "label mt-0.5", children: a })
  ] });
}
function nA(a) {
  if (!a) return null;
  const i = /^(\d+(?:\.\d+)?)\s*([KMGT]?i?B)$/i.exec(a.trim());
  if (!i) return null;
  const l = {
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
  return Number(i[1]) * (l[i[2].toLowerCase()] ?? 1);
}
function l1(a) {
  return (a || "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 64);
}
function aA({ nodeId: a }) {
  const i = wn(a, "incus"), l = ln(a), r = i.data?.instances?.length ?? 0;
  return r ? /* @__PURE__ */ u.jsxs("p", { className: "num mt-3 text-[0.65rem] font-bold ink-3", children: [
    r,
    " instances from ",
    i.source || "incus",
    " · last frame ",
    As(l.snapshot?.ts)
  ] }) : null;
}
function iA({ nodeId: a, onOpenLogs: i }) {
  const l = wn(a, "services"), r = ln(a);
  r.version;
  const [f, d] = O.useState(""), [h, m] = O.useState([]), [y, x] = O.useState(null);
  O.useEffect(() => {
    vn(`/api/nodes/${a}/services`).then((k) => m(k.pinned ?? [])).catch(() => m([]));
  }, [a, r.snapshot?.ts]);
  const v = l.data?.services ?? [], g = l.data?.mode !== "systemd", w = l.data?.summary, T = f ? v.filter((k) => k.id.toLowerCase().includes(f.toLowerCase()) || k.name.toLowerCase().includes(f.toLowerCase())) : v;
  async function A(k) {
    x(k);
    try {
      const C = await vn(`/api/nodes/${a}/services/pin`, {
        method: "POST",
        body: JSON.stringify({ unit: k })
      });
      m(C.pinned ?? []);
    } finally {
      x(null);
    }
  }
  return /* @__PURE__ */ u.jsxs(sn, { span: "wp-span-12", id: "card-services", delay: 0.06, children: [
    /* @__PURE__ */ u.jsx(
      yi,
      {
        title: "Systemd Services & Live Logs",
        icon: /* @__PURE__ */ u.jsx(hT, { size: 17 }),
        kicker: l.status === "ok" ? `${l.data.mode === "systemd" ? "systemctl list-units" : "process table"} · ${w.total ?? 0} units` : "systemctl / journalctl",
        right: /* @__PURE__ */ u.jsx(
          Jt,
          {
            tone: l.status === "ok" ? w.failed ? "warn" : "live" : "idle",
            text: l.status === "ok" ? `${w.active ?? 0} ACTIVE${w.failed ? ` · ${w.failed} FAILED` : ""}` : la(l.status, l.reason),
            pulse: l.status === "ok"
          }
        )
      }
    ),
    l.status !== "ok" && /* @__PURE__ */ u.jsx(xi, { status: l.status, source: l.source, message: l.message, attempted: l.attempted, reason: l.reason }),
    l.status === "ok" && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      l.message && /* @__PURE__ */ u.jsxs("p", { className: "mb-3 flex items-start gap-2 rounded-[14px] p-3 text-[0.72rem] font-bold neu-inset", style: { color: "var(--ink-2)" }, children: [
        /* @__PURE__ */ u.jsx(UT, { size: 13, className: "mt-0.5 shrink-0", style: { color: "var(--c-warn)" } }),
        l.message
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "mb-3 flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsxs("div", { className: "flex flex-1 items-center gap-2 rounded-full neu-tile px-3 py-1.5", children: [
          /* @__PURE__ */ u.jsx(oh, { size: 13, className: "ink-3" }),
          /* @__PURE__ */ u.jsx(
            "input",
            {
              value: f,
              onChange: (k) => d(k.target.value),
              placeholder: "filter units",
              className: "w-full bg-transparent text-[0.78rem] font-bold outline-none",
              style: { color: "var(--ink)" }
            }
          ),
          f && /* @__PURE__ */ u.jsx("button", { onClick: () => d(""), className: "ink-3", "aria-label": "clear filter", children: /* @__PURE__ */ u.jsx(ch, { size: 13 }) })
        ] }),
        /* @__PURE__ */ u.jsxs("span", { className: "label whitespace-nowrap", children: [
          T.length,
          " shown"
        ] }),
        g && /* @__PURE__ */ u.jsx("span", { className: "label wp-hide-narrow", children: "pinned first" })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "space-y-2 pr-1", children: [
        T.map((k) => /* @__PURE__ */ u.jsx(
          sA,
          {
            row: k,
            nodeId: a,
            pinnedList: h,
            pending: y === k.id,
            onPin: () => A(k.id),
            onLogs: () => i(k.id)
          },
          k.id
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
function sA({
  row: a,
  nodeId: i,
  pinnedList: l,
  pending: r,
  onPin: f,
  onLogs: d
}) {
  const h = a.active_state === "active" && a.sub_state === "running", y = a.sub_state === "failed" ? "crit" : h ? "ok" : a.active_state === "active" ? "warn" : "idle", x = lt.series(i, `service.${lA(a.id)}.mem_bytes`), v = a.pinned || l.includes(a.id);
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
            a.started_at ? ` · ${kk(a.started_at)}` : ""
          ] }),
          a.description && /* @__PURE__ */ u.jsx("p", { className: "mt-0.5 truncate text-[0.65rem] font-bold", style: { color: "var(--ink-3)" }, children: a.description })
        ] }),
        /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-2", children: [
          x.length > 1 && /* @__PURE__ */ u.jsx(bn, { points: x, tone: "live", height: 26, className: "wp-hide-narrow w-20", min: 0 }),
          /* @__PURE__ */ u.jsx(Jt, { tone: y, text: a.sub_state }),
          /* @__PURE__ */ u.jsx(
            "button",
            {
              onClick: f,
              disabled: r,
              title: v ? "unpin service" : "pin service to top",
              className: "neu-btn inline-flex h-8 w-8 items-center justify-center",
              style: { color: v ? "var(--c-live)" : "var(--ink-3)" },
              children: v ? /* @__PURE__ */ u.jsx(xT, { size: 13 }) : /* @__PURE__ */ u.jsx(wT, { size: 13 })
            }
          ),
          /* @__PURE__ */ u.jsx(
            "button",
            {
              onClick: d,
              title: "stream journalctl logs",
              className: "neu-btn inline-flex h-8 w-8 items-center justify-center",
              style: { color: "var(--c-live)" },
              children: /* @__PURE__ */ u.jsx(Td, { size: 13 })
            }
          )
        ] })
      ]
    }
  );
}
function lA(a) {
  return (a || "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 64);
}
function rA({
  nodeId: a,
  unit: i,
  onClose: l
}) {
  const [r, f] = O.useState([]), [d, h] = O.useState("loading"), [m, y] = O.useState(""), [x, v] = O.useState(""), [g, w] = O.useState(!1), [T, A] = O.useState(120), [k, C] = O.useState(!1), [V, q] = O.useState(""), L = O.useRef(null), H = O.useCallback(async () => {
    if (i) {
      C(!0);
      try {
        const Y = await vn(
          `/api/nodes/${a}/logs/${encodeURIComponent(i)}?lines=${T}`
        );
        h(Y.status), y(Y.message ?? ""), v(Y.data?.mode ?? ""), f(Y.data?.entries ?? []);
      } catch (Y) {
        h("error"), y(Y.message), f([]);
      } finally {
        C(!1);
      }
    }
  }, [a, i, T]);
  O.useEffect(() => {
    f([]), h("loading"), H();
  }, [H]), O.useEffect(() => {
    if (!g || !i) return;
    const Y = setInterval(H, 4e3);
    return () => clearInterval(Y);
  }, [g, i, H]), O.useEffect(() => {
    const Y = L.current;
    Y && g && (Y.scrollTop = Y.scrollHeight);
  }, [r, g]), O.useEffect(() => {
    const Y = (Q) => {
      Q.key === "Escape" && l();
    };
    return window.addEventListener("keydown", Y), () => window.removeEventListener("keydown", Y);
  }, [l]);
  const K = V ? r.filter((Y) => Y.message.toLowerCase().includes(V.toLowerCase())) : r;
  return /* @__PURE__ */ u.jsx(Lh, { children: i && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
    /* @__PURE__ */ u.jsx(
      Tn.div,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        onClick: l,
        className: "fixed inset-0 z-40",
        style: { background: "color-mix(in oklab, var(--bg) 62%, transparent)", backdropFilter: "blur(6px)" }
      },
      "scrim"
    ),
    /* @__PURE__ */ u.jsx(
      Tn.aside,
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
                /* @__PURE__ */ u.jsx(iT, { size: 12 }),
                " journalctl · ",
                a
              ] }),
              /* @__PURE__ */ u.jsx("h2", { className: "mt-1 truncate text-[1.15rem] font-extrabold", children: i }),
              /* @__PURE__ */ u.jsx("p", { className: "num mt-1 text-[0.68rem] font-bold ink-3", children: d === "loading" ? "fetching…" : `${K.length} lines · mode ${x || "—"} · ${k ? "refreshing" : "idle"}` })
            ] }),
            /* @__PURE__ */ u.jsxs("div", { className: "flex shrink-0 items-center gap-2", children: [
              /* @__PURE__ */ u.jsxs(
                "button",
                {
                  onClick: () => w((Y) => !Y),
                  className: "neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem]",
                  style: { color: g ? "var(--c-live)" : "var(--ink-3)" },
                  children: [
                    /* @__PURE__ */ u.jsx(kT, { size: 12, className: g ? "live-dot" : "" }),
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
                    /* @__PURE__ */ u.jsx(oA, {}),
                    T,
                    " lines"
                  ]
                }
              ),
              /* @__PURE__ */ u.jsx("button", { onClick: l, className: "neu-btn inline-flex h-9 w-9 items-center justify-center", "aria-label": "close drawer", children: /* @__PURE__ */ u.jsx(ch, { size: 15 }) })
            ] })
          ] }),
          /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-2 px-5 py-3", style: { borderBottom: "1px solid var(--hairline)" }, children: [
            /* @__PURE__ */ u.jsxs("div", { className: "flex flex-1 items-center gap-2 rounded-full neu-inset px-3 py-1.5", children: [
              /* @__PURE__ */ u.jsx(oh, { size: 13, className: "ink-3" }),
              /* @__PURE__ */ u.jsx(
                "input",
                {
                  value: V,
                  onChange: (Y) => q(Y.target.value),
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
                onChange: (Y) => A(Number(Y.target.value)),
                className: "num rounded-full neu-inset px-3 py-1.5 text-[0.7rem] font-extrabold outline-none",
                style: { color: "var(--ink-2)" },
                children: [50, 100, 120, 200, 400, 800].map((Y) => /* @__PURE__ */ u.jsx("option", { value: Y, children: Y }, Y))
              }
            )
          ] }),
          d !== "ok" && d !== "loading" && /* @__PURE__ */ u.jsxs("p", { className: "mx-5 mt-4 rounded-[14px] p-3 text-[0.75rem] font-bold neu-inset", style: { color: "var(--c-warn)" }, children: [
            Lk(d),
            ": ",
            m || "the collector returned no log lines"
          ] }),
          /* @__PURE__ */ u.jsx("div", { ref: L, className: "flex-1 overflow-y-auto px-5 py-4", children: d === "loading" ? /* @__PURE__ */ u.jsx("div", { className: "space-y-2", children: Array.from({ length: 8 }).map((Y, Q) => /* @__PURE__ */ u.jsx("div", { className: "h-6 rounded-[10px] neu-inset sweep" }, Q)) }) : K.length ? /* @__PURE__ */ u.jsx("ol", { className: "space-y-1", children: K.map((Y, Q) => /* @__PURE__ */ u.jsxs("li", { className: "grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-[10px] px-2 py-1 hover:neu-tile", children: [
            /* @__PURE__ */ u.jsx("span", { className: "num text-[0.66rem] font-bold", style: { color: "var(--ink-3)" }, children: Y.ts ? String(Y.ts).slice(5, 19) : `#${Q}` }),
            /* @__PURE__ */ u.jsx(
              "span",
              {
                className: "whitespace-pre-wrap break-words font-mono text-[0.74rem] font-semibold leading-snug",
                style: {
                  color: Y.level === "error" ? "var(--c-crit)" : Y.level === "warn" ? "var(--c-warn)" : "var(--ink-2)"
                },
                children: Y.message
              }
            )
          ] }, Q)) }) : /* @__PURE__ */ u.jsxs("p", { className: "text-[0.78rem] font-bold ink-3", children: [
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
              pt(r.length, 0),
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
function oA() {
  return /* @__PURE__ */ u.jsxs("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.4", strokeLinecap: "round", children: [
    /* @__PURE__ */ u.jsx("path", { d: "M21 12a9 9 0 1 1-3-6.7L21 8" }),
    /* @__PURE__ */ u.jsx("path", { d: "M21 3v5h-5" })
  ] });
}
const cA = [
  { value: "local", label: "Local (this machine)", hint: "collectors run inside the FastAPI process" },
  { value: "ssh", label: "SSH into host", hint: "same collectors, wrapped in ssh — needs key auth" },
  { value: "agent_poll", label: "host-agent (dashboard polls)", hint: "agent serves :8091/telemetry.json, backend pulls it" },
  { value: "agent_push", label: "host-agent (agent pushes)", hint: "agent POSTs /api/agent/push every 1.5s" }
], r1 = {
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
function uA({
  open: a,
  node: i,
  onClose: l,
  onSaved: r
}) {
  const [f, d] = O.useState(r1), [h, m] = O.useState(null), [y, x] = O.useState(!1), [v, g] = O.useState(null), [w, T] = O.useState({}), [A, k] = O.useState(!1), [C, V] = O.useState(!1), [q, L] = O.useState("");
  function H(Z) {
    const Lt = Z.message;
    m(Lt);
    const Gt = Z instanceof yb;
    V(Gt ? Z.needsAdmin : /invalid X-Admin-Token/i.test(Lt));
  }
  function K() {
    s1(q.trim() || null), L(""), V(!1), m(null);
  }
  async function Y() {
    if (i) {
      m(null);
      try {
        const Z = await vn(`/api/nodes/${i.id}/register`, {
          method: "POST",
          body: JSON.stringify({ server: qh() })
        });
        T({ command: Z.command });
      } catch (Z) {
        H(Z), T({ note: Z.message });
      }
    }
  }
  async function Q() {
    if (w.command)
      try {
        await navigator.clipboard.writeText(w.command), k(!0), setTimeout(() => k(!1), 4e3);
      } catch {
        T({ ...w, note: "clipboard blocked — select the text and copy manually" });
      }
  }
  O.useEffect(() => {
    a && (m(null), g(null), T({}), k(!1), d(
      i ? {
        ...i,
        bmc_password: "",
        redfish_password: "",
        agent_token: ""
      } : { ...r1 }
    ));
  }, [a, i]), O.useEffect(() => {
    const Z = (Lt) => Lt.key === "Escape" && l();
    return a && window.addEventListener("keydown", Z), () => window.removeEventListener("keydown", Z);
  }, [a, l]);
  const G = (Z, Lt) => d((Gt) => ({ ...Gt, [Z]: Lt }));
  async function at() {
    x(!0), m(null);
    try {
      i ? await vn(`/api/nodes/${i.id}`, { method: "PUT", body: JSON.stringify(f) }) : await vn("/api/nodes", { method: "POST", body: JSON.stringify(f) }), r(), l();
    } catch (Z) {
      H(Z);
    } finally {
      x(!1);
    }
  }
  async function P() {
    if (i) {
      m(null);
      try {
        await vn(`/api/nodes/${i.id}`, { method: "DELETE" }), r(), l();
      } catch (Z) {
        H(Z);
      }
    }
  }
  async function rt() {
    if (i)
      try {
        const Z = await vn(`/api/nodes/${i.id}/token`, { method: "POST" });
        g(Z.token), T({});
      } catch (Z) {
        H(Z);
      }
  }
  return /* @__PURE__ */ u.jsx(Lh, { children: a && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
    /* @__PURE__ */ u.jsx(
      Tn.div,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        onClick: l,
        className: "fixed inset-0 z-40",
        style: { background: "color-mix(in oklab, var(--bg) 65%, transparent)", backdropFilter: "blur(7px)" }
      },
      "backdrop"
    ),
    /* @__PURE__ */ u.jsx("div", { className: "fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8", children: /* @__PURE__ */ u.jsxs(
      Tn.div,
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
                /* @__PURE__ */ u.jsx(Ts, { size: 12 }),
                " node registry · sqlite"
              ] }),
              /* @__PURE__ */ u.jsx("h2", { className: "mt-1 text-[1.4rem] font-extrabold", children: i ? `Edit ${i.name}` : "Add Node / BMC" }),
              /* @__PURE__ */ u.jsx("p", { className: "mt-1 max-w-md text-[0.76rem] font-bold ink-3", children: i ? "Secrets are stored server-side; leave a credential blank to keep the existing value." : "Pre-configured nodes stream live the moment an agent or collector can reach them." })
            ] }),
            /* @__PURE__ */ u.jsx("button", { onClick: l, className: "neu-btn h-9 w-9 shrink-0 items-center justify-center", "aria-label": "close", children: /* @__PURE__ */ u.jsx(ch, { size: 16 }) })
          ] }),
          /* @__PURE__ */ u.jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: [
            /* @__PURE__ */ u.jsx(mn, { label: "Node name", value: String(f.name ?? ""), onChange: (Z) => G("name", Z), placeholder: "my-workstation" }),
            /* @__PURE__ */ u.jsx(mn, { label: "Host / address", value: String(f.host ?? ""), onChange: (Z) => G("host", Z), placeholder: "192.168.1.50" }),
            /* @__PURE__ */ u.jsx("div", { className: "sm:col-span-2", children: /* @__PURE__ */ u.jsx(mn, { label: "Description", value: String(f.description ?? ""), onChange: (Z) => G("description", Z), placeholder: "AMD Ryzen 9 / 4× RTX PRO Blackwell / ZFS" }) }),
            /* @__PURE__ */ u.jsxs("div", { className: "sm:col-span-2", children: [
              /* @__PURE__ */ u.jsx("span", { className: "label", children: "Collection mode" }),
              /* @__PURE__ */ u.jsx("div", { className: "mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2", children: cA.map((Z) => /* @__PURE__ */ u.jsxs(
                "button",
                {
                  onClick: () => G("mode", Z.value),
                  className: `rounded-[16px] p-3 text-left transition-all ${f.mode === Z.value ? "neu-inset" : "neu-tile"}`,
                  children: [
                    /* @__PURE__ */ u.jsx("p", { className: "text-[0.8rem] font-extrabold", style: { color: f.mode === Z.value ? "var(--c-live)" : "var(--ink)" }, children: Z.label }),
                    /* @__PURE__ */ u.jsx("p", { className: "mt-0.5 text-[0.68rem] font-bold ink-3", children: Z.hint })
                  ]
                },
                Z.value
              )) })
            ] }),
            (f.mode === "agent_poll" || f.mode === "agent_push") && /* @__PURE__ */ u.jsxs("div", { className: "sm:col-span-2 rounded-[18px] p-4 neu-tile", children: [
              /* @__PURE__ */ u.jsxs("p", { className: "label flex items-center gap-1.5", children: [
                /* @__PURE__ */ u.jsx(cT, { size: 12 }),
                " host-agent"
              ] }),
              /* @__PURE__ */ u.jsxs("div", { className: "mt-2 grid grid-cols-2 gap-3", children: [
                /* @__PURE__ */ u.jsx(o1, { label: "Agent port", value: Number(f.agent_port ?? 8091), onChange: (Z) => G("agent_port", Z) }),
                /* @__PURE__ */ u.jsx("div", { className: "flex items-end", children: /* @__PURE__ */ u.jsx("p", { className: "num text-[0.68rem] font-bold ink-3", children: i?.agent_token_set || i?.has_agent_token ? "token set — rotate to replace" : "no token: any agent claiming this node id is accepted" }) })
              ] }),
              /* @__PURE__ */ u.jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-2", children: [
                i && /* @__PURE__ */ u.jsx("button", { onClick: rt, className: "neu-btn px-3 py-1.5 text-[0.7rem]", children: "Rotate token" }),
                v && /* @__PURE__ */ u.jsx("code", { className: "num rounded-full neu-inset px-3 py-1.5 text-[0.68rem]", style: { color: "var(--c-warn)" }, children: v }),
                i && !v && /* @__PURE__ */ u.jsx("button", { onClick: Y, className: "neu-btn px-3 py-1.5 text-[0.7rem]", children: "Get install command" })
              ] }),
              w.command ? /* @__PURE__ */ u.jsxs("div", { className: "mt-3", children: [
                /* @__PURE__ */ u.jsxs("p", { className: "label", children: [
                  "paste on ",
                  i?.id ?? f.id,
                  " — stdlib python3 only, no pip"
                ] }),
                /* @__PURE__ */ u.jsx("pre", { className: "num mt-1.5 overflow-x-auto rounded-[16px] p-3 text-[0.66rem] leading-relaxed neu-inset", children: w.command }),
                /* @__PURE__ */ u.jsxs("div", { className: "mt-2 flex flex-wrap items-center gap-2", children: [
                  /* @__PURE__ */ u.jsx("button", { onClick: Q, className: "neu-btn px-3 py-1.5 text-[0.7rem]", children: A ? "Copied" : "Copy command" }),
                  A && /* @__PURE__ */ u.jsx("span", { className: "num text-[0.66rem] font-bold ink-3", children: "token is shown once — it is not stored retrievably" })
                ] }),
                /* @__PURE__ */ u.jsx("p", { className: "num mt-2 break-all text-[0.64rem] font-bold ink-3", children: "saves the token in ~/.config/workstation-pulse/agent-<node>.env (0600), not in the unit file" })
              ] }) : /* @__PURE__ */ u.jsx("p", { className: "num mt-3 break-all text-[0.66rem] font-bold ink-3", children: w.note ?? "Save the node, then “Get install command” mints its token and prints the one-line installer." })
            ] }),
            f.mode === "ssh" && /* @__PURE__ */ u.jsxs("div", { className: "sm:col-span-2 grid grid-cols-2 gap-3", children: [
              /* @__PURE__ */ u.jsx(mn, { label: "SSH user", value: String(f.ssh_user ?? ""), onChange: (Z) => G("ssh_user", Z), placeholder: "root" }),
              /* @__PURE__ */ u.jsx(o1, { label: "SSH port", value: Number(f.ssh_port ?? 22), onChange: (Z) => G("ssh_port", Z) })
            ] }),
            /* @__PURE__ */ u.jsxs("div", { className: "sm:col-span-2 mt-2", children: [
              /* @__PURE__ */ u.jsxs("p", { className: "label flex items-center gap-1.5", children: [
                /* @__PURE__ */ u.jsx(La, { size: 12 }),
                " BMC / IPMI + Redfish"
              ] }),
              /* @__PURE__ */ u.jsxs("div", { className: "mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2", children: [
                /* @__PURE__ */ u.jsx(mn, { label: "BMC host", value: String(f.bmc_host ?? ""), onChange: (Z) => G("bmc_host", Z), placeholder: "192.168.1.200" }),
                /* @__PURE__ */ u.jsx(mn, { label: "IPMI interface", value: String(f.bmc_interface ?? "lanplus"), onChange: (Z) => G("bmc_interface", Z), placeholder: "lanplus" }),
                /* @__PURE__ */ u.jsx(mn, { label: "BMC user", value: String(f.bmc_user ?? ""), onChange: (Z) => G("bmc_user", Z), placeholder: "ADMIN" }),
                /* @__PURE__ */ u.jsx(
                  mn,
                  {
                    label: `BMC password${i?.bmc_password_set ? " (stored)" : ""}`,
                    type: "password",
                    value: f.bmc_password,
                    onChange: (Z) => G("bmc_password", Z),
                    secretSet: !!i?.bmc_password_set
                  }
                ),
                /* @__PURE__ */ u.jsx(mn, { label: "Redfish URL", value: String(f.redfish_url ?? ""), onChange: (Z) => G("redfish_url", Z), placeholder: "https://192.168.1.200" }),
                /* @__PURE__ */ u.jsx(mn, { label: "Redfish user", value: String(f.redfish_user ?? ""), onChange: (Z) => G("redfish_user", Z), placeholder: "optional" }),
                /* @__PURE__ */ u.jsx(
                  mn,
                  {
                    label: `Redfish password${i?.redfish_password_set ? " (stored)" : ""}`,
                    type: "password",
                    value: f.redfish_password,
                    onChange: (Z) => G("redfish_password", Z),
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
                  onChange: (Z) => G("enabled", Z.target.checked ? 1 : 0),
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
                  onChange: (Z) => L(Z.target.value),
                  placeholder: "paste the collector admin credential",
                  "aria-label": "collector admin credential",
                  className: "num min-w-[16rem] flex-1 rounded-[14px] px-3 py-2 text-[0.72rem] font-bold neu-inset"
                }
              ),
              /* @__PURE__ */ u.jsx("button", { onClick: K, className: "neu-btn px-3 py-1.5 text-[0.7rem]", children: "Unlock" }),
              vb() && /* @__PURE__ */ u.jsx("button", { onClick: () => {
                s1(null), L("");
              }, className: "neu-btn px-3 py-1.5 text-[0.7rem]", children: "Forget" })
            ] }),
            /* @__PURE__ */ u.jsx("p", { className: "num mt-2 text-[0.64rem] font-bold ink-3", children: "kept in sessionStorage for this tab only; sent as X-Admin-Token, never in a URL" })
          ] }),
          /* @__PURE__ */ u.jsxs("footer", { className: "mt-6 flex items-center justify-between gap-3", children: [
            i ? /* @__PURE__ */ u.jsxs("button", { onClick: P, className: "neu-btn inline-flex items-center gap-1.5 px-4 py-2 text-[0.74rem]", style: { color: "var(--c-crit)" }, children: [
              /* @__PURE__ */ u.jsx(w1, { size: 13 }),
              " Remove node"
            ] }) : /* @__PURE__ */ u.jsx("span", { className: "label", children: "new nodes appear in the selector immediately" }),
            /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ u.jsx("button", { onClick: l, className: "neu-btn px-4 py-2 text-[0.74rem]", style: { color: "var(--ink-2)" }, children: "Cancel" }),
              /* @__PURE__ */ u.jsxs(
                "button",
                {
                  onClick: at,
                  disabled: y || !f.name,
                  className: "neu-btn inline-flex items-center gap-1.5 px-4 py-2 text-[0.74rem]",
                  style: { color: "var(--c-live)" },
                  children: [
                    i ? /* @__PURE__ */ u.jsx(_T, { size: 13 }) : /* @__PURE__ */ u.jsx(rh, { size: 13 }),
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
  onChange: l,
  placeholder: r,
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
        placeholder: d && !h && !i ? "•••••••• blank keeps it" : r,
        onChange: (m) => l(m.target.value),
        className: `neu-field mt-1.5 text-[0.8rem] ${h ? "opacity-50 line-through" : ""}`,
        autoComplete: "off"
      }
    ),
    d ? /* @__PURE__ */ u.jsx(
      "button",
      {
        type: "button",
        onClick: () => l(h ? "" : null),
        className: "mt-1 text-[0.68rem] font-extrabold uppercase tracking-wider opacity-70 hover:opacity-100",
        children: h ? "keep stored value" : "clear stored value"
      }
    ) : null
  ] });
}
function o1({ label: a, value: i, onChange: l }) {
  return /* @__PURE__ */ u.jsxs("label", { className: "block", children: [
    /* @__PURE__ */ u.jsx("span", { className: "label", children: a }),
    /* @__PURE__ */ u.jsx(
      "input",
      {
        type: "number",
        value: i,
        onChange: (r) => l(Number(r.target.value)),
        className: "neu-field num mt-1.5 text-[0.8rem]"
      }
    )
  ] });
}
class aa extends O.Component {
  state = { error: null };
  static getDerivedStateFromError(i) {
    return { error: i };
  }
  componentDidCatch(i, l) {
    console.error(`[card ${this.props.label ?? "?"}]`, i, l.componentStack);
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
let ec = {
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
function fA(a) {
  ec = { ...ec, ...a };
}
function xb(a) {
  ec.apply(a);
}
function Yh() {
  return ec.read() ?? "dark";
}
const dA = {
  thermal: vs,
  vram: gn,
  util: gn,
  power: vs,
  memory: gn,
  swap: gn,
  load: gn,
  disk: Nl,
  zpool: Nl,
  zfs_capacity: Nl,
  nvme: Nl,
  fan: gn,
  psu: vs,
  uptime: gn,
  offline: Nl,
  no_data: La
}, hA = {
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
function mA(a) {
  return lt.nodes.find((i) => i.id === a)?.name ?? a;
}
function pA(a) {
  const i = a.unit === "C" ? "°C" : a.unit === "%" ? "%" : a.unit === "W" ? " W" : a.unit === "RPM" ? " RPM" : a.unit === "x" ? "×" : a.unit === "s" ? "s" : "";
  return `${typeof a.value == "number" ? a.value.toLocaleString(void 0, { maximumFractionDigits: 1 }) : String(a.value)}${i}`;
}
function c1(a) {
  return typeof a == "number" ? a.toLocaleString(void 0, { maximumFractionDigits: 2 }) : String(a);
}
function gA({ onPickNode: a }) {
  const i = gb(), l = [];
  for (const [d, h] of Object.entries(i))
    for (const m of h.alerts ?? []) l.push({ nodeId: d, alert: m });
  l.sort((d, h) => {
    const m = { crit: 0, warn: 1, ok: 2 };
    return (m[d.alert.severity] ?? 2) - (m[h.alert.severity] ?? 2) || d.nodeId.localeCompare(h.nodeId);
  });
  const r = l.filter((d) => d.alert.severity === "crit").length, f = l.filter((d) => d.alert.severity === "warn").length;
  return /* @__PURE__ */ u.jsxs(sn, { span: "wp-span-12", delay: 0.03, children: [
    /* @__PURE__ */ u.jsxs("div", { className: "mb-4 flex flex-wrap items-center justify-between gap-3", children: [
      /* @__PURE__ */ u.jsxs("p", { className: "card-title flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsx(La, { size: 15 }),
        " Alert center"
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsx(Jt, { tone: r ? "crit" : f ? "warn" : "ok", text: `${r} crit · ${f} warn`, pulse: r > 0 }),
        /* @__PURE__ */ u.jsx("span", { className: "label", children: "rules evaluated by the collector, not the browser" })
      ] })
    ] }),
    l.length === 0 ? /* @__PURE__ */ u.jsxs("div", { className: "neu-inset flex items-center gap-3 p-4", children: [
      /* @__PURE__ */ u.jsx(gn, { size: 16, style: { color: "var(--c-ok)" } }),
      /* @__PURE__ */ u.jsxs("p", { className: "text-[0.8rem] font-bold ink-2", children: [
        "No rules firing across ",
        Object.keys(i).length || lt.nodes.length,
        " nodes. Thresholds come from",
        /* @__PURE__ */ u.jsx("span", { className: "font-mono", children: " backend/app/config.py" }),
        " and are published to this UI, so colours and alerts cannot drift apart."
      ] })
    ] }) : /* @__PURE__ */ u.jsx("div", { className: "wp-col wp-col--2to3 gap-2.5", children: l.map(({ nodeId: d, alert: h }) => {
      const m = dA[h.rule] ?? jd, y = Ok(h.severity);
      return /* @__PURE__ */ u.jsxs(
        "button",
        {
          onClick: () => a(d),
          className: "wp-alert-tile neu-tile p-3.5 text-left",
          children: [
            /* @__PURE__ */ u.jsxs("div", { className: "flex items-start justify-between gap-2", children: [
              /* @__PURE__ */ u.jsxs("span", { className: "flex min-w-0 items-center gap-2", children: [
                /* @__PURE__ */ u.jsx(m, { size: 14, style: { color: `var(--c-${y})` } }),
                /* @__PURE__ */ u.jsx("span", { className: "truncate text-[0.8rem] font-extrabold", children: hA[h.rule] ?? h.rule })
              ] }),
              /* @__PURE__ */ u.jsx("span", { className: "kpi shrink-0 text-[0.95rem]", style: { color: `var(--c-${y})` }, children: pA(h) })
            ] }),
            /* @__PURE__ */ u.jsx("p", { className: "mt-1.5 truncate text-[0.72rem] font-bold ink-2", children: h.label }),
            /* @__PURE__ */ u.jsxs("p", { className: "num mt-1 truncate text-[0.62rem] font-bold ink-3", children: [
              mA(d),
              " · warn ",
              c1(h.warn),
              " · crit ",
              c1(h.crit),
              h.severity === "warn" && h.unit === "s" ? ` · ${As(Date.now() / 1e3 - Number(h.value))} ago` : ""
            ] }),
            h.note && /* @__PURE__ */ u.jsx("p", { className: "mt-1.5 text-[0.66rem] font-bold", style: { color: `var(--c-${y})` }, children: h.note })
          ]
        },
        `${d}:${h.metric}`
      );
    }) })
  ] });
}
const vA = [
  { label: "5m", seconds: 300 },
  { label: "15m", seconds: 900 },
  { label: "30m", seconds: 1800 },
  { label: "1h", seconds: 3600 },
  { label: "6h", seconds: 21600 },
  { label: "24h", seconds: 86400 }
], bb = ["system", "thermals", "gpus", "bmc", "incus", "services"], yA = [
  { id: "overview", label: "Overview" },
  { id: "gpus", label: "GPUs" },
  { id: "containers", label: "Containers & Services" },
  { id: "pipeline", label: "Pipeline & Setup" }
], xA = {
  overview: ["system", "thermals"],
  gpus: ["gpus"],
  containers: ["incus", "bmc", "services"],
  pipeline: ["system", "thermals", "gpus", "bmc", "incus", "services"]
};
function bA(a, i, l) {
  const f = xA[a].filter((d) => i?.sections?.[d]?.status !== "ok");
  return a === "overview" && l > 0 ? { badge: `${l} alert${l === 1 ? "" : "s"}`, badgeTone: "crit" } : f.length ? { badge: `${f.length} gap${f.length === 1 ? "" : "s"}`, badgeTone: "warn" } : {};
}
function wA({ focusNodeId: a, onboarding: i } = {}) {
  const [l, r] = O.useState(Yh), [f, d] = O.useState([]), [h, m] = O.useState(""), [y, x] = O.useState(900), [v, g] = O.useState("overview"), [w, T] = O.useState(!1), [A, k] = O.useState(null), [C, V] = O.useState(null), [q, L] = O.useState(!1), H = Gk();
  O.useEffect(() => {
    xb(l);
  }, [l]);
  const K = O.useCallback(() => {
    vn("/api/nodes").then((ct) => {
      d(ct.nodes), lt.setNodes(ct.nodes), m((N) => a && ct.nodes.some((et) => et.id === a) ? a : N && ct.nodes.some((et) => et.id === N) ? N : ct.nodes[0]?.id ?? "");
    }).catch(() => d([]));
  }, []);
  O.useEffect(() => {
    K();
  }, [K, a]), O.useEffect(() => H(y), [y, H]), Ik({ nodeIds: [], windowSeconds: y }), Ss();
  const Y = f.find((ct) => ct.id === h) ?? null, Q = O.useRef(null), G = Uk(Q), at = O.useMemo(
    () => G.container ? { current: G.container } : null,
    [G.container]
  ), { scrollYProgress: P } = wk(
    at ? { container: at, axis: "y" } : { axis: "y" }
  ), rt = Nk(P, { stiffness: 90, damping: 22 }), Z = Io(P, [0, 0.06], [1, 0.15]), Lt = Io(P, [0, 0.06], [0, -26]), [Gt, Ct] = O.useState(!1);
  W4(P, "change", (ct) => Ct(ct > 0.012));
  const X = Ss(), ot = X.status === "open" ? "live" : X.status === "reconnecting" ? "warn" : "idle", mt = ln(h || null)?.snapshot ?? null, yt = gb(), Ft = Object.values(yt).reduce((ct, N) => ct + (N.alerts?.length ?? 0), 0), Oe = yA.map((ct) => ({ ...ct, ...bA(ct.id, mt, Ft) }));
  return /* @__PURE__ */ u.jsx(mb.Provider, { value: G, children: /* @__PURE__ */ u.jsxs("div", { ref: Q, className: "min-h-full", children: [
    /* @__PURE__ */ u.jsx(Tn.div, { className: "wp-progress-rail", style: { scaleX: rt } }),
    /* @__PURE__ */ u.jsxs("header", { className: `wp-header ${Gt ? "is-scrolled" : ""}`, children: [
      /* @__PURE__ */ u.jsxs("div", { className: "mx-auto flex max-w-[1500px] flex-wrap items-center gap-3 px-5 py-4 sm:px-8", children: [
        /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ u.jsx(
            "span",
            {
              className: "flex h-11 w-11 items-center justify-center rounded-[16px] neu-tile",
              style: { color: "var(--c-live)" },
              children: /* @__PURE__ */ u.jsx(gn, { size: 20 })
            }
          ),
          /* @__PURE__ */ u.jsxs("div", { children: [
            /* @__PURE__ */ u.jsx("h1", { className: "wp-wordmark", children: "Workstation Pulse" }),
            /* @__PURE__ */ u.jsx("p", { className: "label mt-1", children: "infrastructure observability · live telemetry" })
          ] })
        ] }),
        /* @__PURE__ */ u.jsxs("div", { className: "relative ml-auto", children: [
          /* @__PURE__ */ u.jsxs(
            "button",
            {
              onClick: () => L((ct) => !ct),
              className: "neu-btn flex min-w-[224px] items-center gap-2 px-4 py-2.5 text-left",
              children: [
                /* @__PURE__ */ u.jsx(Ts, { size: 14, style: { color: "var(--c-live)" } }),
                /* @__PURE__ */ u.jsxs("span", { className: "min-w-0 flex-1", children: [
                  /* @__PURE__ */ u.jsx("span", { className: "block truncate text-[0.82rem] font-extrabold", children: Y?.name ?? "select node" }),
                  /* @__PURE__ */ u.jsx("span", { className: "num mt-1 block truncate text-[0.62rem] font-bold ink-3", children: Y ? `${Y.mode}${Y.host ? ` · ${Y.host}` : ""}` : "loading registry…" })
                ] }),
                /* @__PURE__ */ u.jsx(
                  sh,
                  {
                    size: 14,
                    className: `ink-3 transition-transform ${q ? "rotate-180" : ""}`
                  }
                )
              ]
            }
          ),
          q && /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
            /* @__PURE__ */ u.jsx("div", { className: "fixed inset-0 z-40", onClick: () => L(!1) }),
            /* @__PURE__ */ u.jsx(
              Tn.ul,
              {
                initial: { opacity: 0, y: -8 },
                animate: { opacity: 1, y: 0 },
                className: "absolute right-0 z-50 mt-2 w-[320px] overflow-hidden rounded-[18px] p-2 neu",
                children: f.map((ct) => /* @__PURE__ */ u.jsx("li", { children: /* @__PURE__ */ u.jsxs(
                  "button",
                  {
                    onClick: () => {
                      m(ct.id), L(!1);
                    },
                    className: "flex w-full items-center gap-3 rounded-[14px] px-3 py-2 text-left hover:neu-tile",
                    style: { background: ct.id === h ? "var(--track)" : "transparent" },
                    children: [
                      /* @__PURE__ */ u.jsxs("span", { className: "min-w-0 flex-1", children: [
                        /* @__PURE__ */ u.jsx("span", { className: "block truncate text-[0.78rem] font-extrabold", children: ct.name }),
                        /* @__PURE__ */ u.jsxs("span", { className: "num block truncate text-[0.62rem] font-bold ink-3", children: [
                          ct.mode,
                          " · ",
                          ct.host || "local",
                          " ",
                          ct.enabled ? "" : "· paused"
                        ] })
                      ] }),
                      ct.telemetry && /* @__PURE__ */ u.jsx(
                        Jt,
                        {
                          tone: cc(
                            ct.telemetry.sections?.system ?? "unavailable",
                            ct.telemetry.reasons?.system
                          ),
                          text: la(
                            ct.telemetry.sections?.system ?? "unavailable",
                            ct.telemetry.reasons?.system
                          )
                        }
                      ),
                      ct.id === h && /* @__PURE__ */ u.jsx(p1, { size: 14, style: { color: "var(--c-live)" } })
                    ]
                  }
                ) }, ct.id))
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ u.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u.jsx(
            "button",
            {
              onClick: K,
              title: "reload node registry",
              className: "neu-btn inline-flex h-10 w-10 items-center justify-center",
              style: { color: "var(--ink-2)" },
              children: /* @__PURE__ */ u.jsx(Yl, { size: 15 })
            }
          ),
          /* @__PURE__ */ u.jsxs(
            "button",
            {
              onClick: () => {
                k(null), T(!0);
              },
              className: "neu-btn inline-flex items-center gap-1.5 px-4 py-2.5 text-[0.76rem]",
              style: { color: "var(--c-live)" },
              children: [
                /* @__PURE__ */ u.jsx(rh, { size: 14 }),
                " Add Node / BMC"
              ]
            }
          ),
          /* @__PURE__ */ u.jsxs(
            "button",
            {
              onClick: () => r((ct) => ct === "dark" ? "light" : "dark"),
              title: "toggle theme",
              className: "neu-btn inline-flex h-10 items-center gap-2 px-3",
              children: [
                l === "dark" ? /* @__PURE__ */ u.jsx(b1, { size: 15, style: { color: "var(--c-warn)" } }) : /* @__PURE__ */ u.jsx(y1, { size: 15, style: { color: "var(--c-live)" } }),
                /* @__PURE__ */ u.jsx("span", { className: "label hidden sm:block", children: l === "dark" ? "light" : "dark" })
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "wp-header-tabs mx-auto flex max-w-[1500px] items-center gap-3 px-5 py-3 sm:px-8", children: [
        /* @__PURE__ */ u.jsx(Hk, { tabs: Oe, active: v, onPick: (ct) => g(ct) }),
        /* @__PURE__ */ u.jsxs("div", { className: "ml-auto flex flex-wrap items-center gap-2", children: [
          /* @__PURE__ */ u.jsx("span", { className: "label mr-1", children: "window" }),
          vA.map((ct) => /* @__PURE__ */ u.jsxs(
            "button",
            {
              title: ct.seconds <= X.historySeconds ? `full rate (${pt(X.tickSeconds, 1)}s samples)` : `downsampled to ${pt(X.coarseSeconds ?? 15, 0)}s means`,
              onClick: () => x(ct.seconds),
              className: `neu-btn wp-window-chip px-3 py-1.5 text-[0.68rem] ${y === ct.seconds ? "is-active" : ""}`,
              style: { color: y === ct.seconds ? "var(--c-live)" : "var(--ink-2)" },
              children: [
                ct.label,
                ct.seconds > X.historySeconds && /* @__PURE__ */ u.jsx("span", { className: "label ml-1", children: "↓" })
              ]
            },
            ct.seconds
          ))
        ] })
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("main", { className: "mx-auto max-w-[1500px] px-5 pb-24 sm:px-8", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "mt-4 flex flex-wrap items-center justify-between gap-3", children: [
        /* @__PURE__ */ u.jsxs("p", { className: "wp-stream-rail label flex items-center gap-2", children: [
          /* @__PURE__ */ u.jsx(
            "span",
            {
              className: `h-1.5 w-1.5 rounded-full ${X.status === "open" ? "live-dot" : ""}`,
              style: { background: `var(--c-${ot === "live" ? "live" : ot})` }
            }
          ),
          "websocket /ws/telemetry · ",
          X.status,
          " · tick ",
          pt(X.tickSeconds, 1),
          "s · ",
          X.clients,
          " client",
          X.clients === 1 ? "" : "s"
        ] }),
        /* @__PURE__ */ u.jsxs("span", { className: "num inline-flex items-center gap-1.5 text-[0.68rem] font-bold ink-3", children: [
          X.status === "open" ? /* @__PURE__ */ u.jsx(WT, { size: 12 }) : /* @__PURE__ */ u.jsx(JT, { size: 12 }),
          "last frame ",
          As(X.lastTickAt),
          X.resolution === "coarse" ? ` · ${X.windowSeconds / 3600}h at ${pt(X.coarseSeconds ?? 15, 0)}s downsample` : ` · ${X.historySeconds / 60}m at ${pt(X.tickSeconds, 1)}s`
        ] })
      ] }),
      Y ? /* @__PURE__ */ u.jsx("div", { className: "wp-bento-wrap", children: /* @__PURE__ */ u.jsxs("div", { className: "wp-bento mt-5", children: [
        /* @__PURE__ */ u.jsxs(zo, { id: "overview", active: v === "overview", children: [
          /* @__PURE__ */ u.jsx(TA, { nodes: f, activeId: h, onPick: m }),
          /* @__PURE__ */ u.jsx(gA, { onPickNode: m }),
          /* @__PURE__ */ u.jsx(SA, { active: Y, heroOpacity: Z, heroLift: Lt }),
          /* @__PURE__ */ u.jsx(aa, { label: "system", children: /* @__PURE__ */ u.jsx(Xk, { nodeId: h }) }),
          /* @__PURE__ */ u.jsx(EA, { node: Y, snap: mt }),
          /* @__PURE__ */ u.jsx(aa, { label: "thermals", children: /* @__PURE__ */ u.jsx(Kk, { nodeId: h }) }),
          /* @__PURE__ */ u.jsx(aa, { label: "zfs", children: /* @__PURE__ */ u.jsx($k, { nodeId: h }) })
        ] }),
        /* @__PURE__ */ u.jsx(zo, { id: "gpus", active: v === "gpus", children: /* @__PURE__ */ u.jsx(aa, { label: "gpus", children: /* @__PURE__ */ u.jsx(Qk, { nodeId: h }) }) }),
        /* @__PURE__ */ u.jsxs(zo, { id: "containers", active: v === "containers", children: [
          /* @__PURE__ */ u.jsx(aa, { label: "incus", children: /* @__PURE__ */ u.jsx(eA, { nodeId: h, nodeMode: Y.mode, onRefresh: K }) }),
          /* @__PURE__ */ u.jsx(aa, { label: "bmc", children: /* @__PURE__ */ u.jsx(Jk, { nodeId: h }) }),
          /* @__PURE__ */ u.jsx(aa, { label: "services", children: /* @__PURE__ */ u.jsx(iA, { nodeId: h, onOpenLogs: V }) })
        ] }),
        /* @__PURE__ */ u.jsxs(zo, { id: "pipeline", active: v === "pipeline", children: [
          i,
          /* @__PURE__ */ u.jsx(aa, { label: "pipeline", children: /* @__PURE__ */ u.jsx(_A, { nodeId: h, node: Y }) }),
          /* @__PURE__ */ u.jsx(aa, { label: "setup", children: /* @__PURE__ */ u.jsx(
            MA,
            {
              nodes: f,
              activeId: h,
              onPickNode: m,
              onEditNode: (ct) => {
                k(ct), T(!0);
              }
            }
          ) })
        ] })
      ] }) }) : /* @__PURE__ */ u.jsx(sn, { span: "wp-span-12", children: /* @__PURE__ */ u.jsxs("p", { className: "text-[0.85rem] font-bold ink-2", children: [
        "Loading the node registry…",
        " ",
        /* @__PURE__ */ u.jsx("span", { className: "num", children: "if this persists, the FastAPI backend on :8090 is not reachable." })
      ] }) }),
      /* @__PURE__ */ u.jsxs("footer", { className: "mt-10 flex flex-wrap items-center justify-between gap-3 text-[0.68rem] font-bold ink-3", children: [
        /* @__PURE__ */ u.jsxs("span", { className: "num", children: [
          f.length,
          " configured nodes · sections ",
          bb.join(" / "),
          " · SQLite registry at backend/data"
        ] }),
        /* @__PURE__ */ u.jsxs(
          "button",
          {
            onClick: () => {
              k(Y), T(!0);
            },
            className: "neu-btn px-3 py-1.5 text-[0.68rem]",
            style: { color: "var(--ink-2)" },
            children: [
              "edit ",
              Y?.name ?? "node"
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ u.jsx(uA, { open: w, node: A, onClose: () => T(!1), onSaved: K }),
    /* @__PURE__ */ u.jsx(rA, { nodeId: h, unit: C, onClose: () => V(null) })
  ] }) });
}
function SA({
  active: a,
  heroOpacity: i,
  heroLift: l
}) {
  return /* @__PURE__ */ u.jsxs(Tn.section, { style: { opacity: i, y: l }, className: "wp-span-12 pt-2 pb-6", children: [
    /* @__PURE__ */ u.jsxs("h2", { className: "wp-hero-title max-w-3xl text-[2.15rem] sm:text-[2.7rem]", children: [
      a?.name ?? "this host",
      /* @__PURE__ */ u.jsx("span", { className: "ink-3 font-extrabold", children: " — hardware, thermals, BMC, Incus & services, live." })
    ] }),
    /* @__PURE__ */ u.jsxs("p", { className: "mt-3 max-w-2xl text-[0.84rem] font-bold ink-2", children: [
      "Every number below is streamed by the collectors in ",
      /* @__PURE__ */ u.jsx("span", { className: "font-mono", children: "backend/app/collectors" }),
      a?.mode?.startsWith("agent") ? ` and pushed by host-agent.py on ${a.host}` : " on this host",
      ". Nothing is hard-coded; a tool that is missing shows up as a tool-gap instead of a made-up value."
    ] })
  ] });
}
function TA({
  nodes: a,
  activeId: i,
  onPick: l
}) {
  const r = Ss(), { enabled: f, live: d } = jA(a, r.coverage);
  return /* @__PURE__ */ u.jsxs(sn, { span: "wp-span-12", delay: 0.01, children: [
    /* @__PURE__ */ u.jsxs("div", { className: "mb-4 flex items-center justify-between gap-4", children: [
      /* @__PURE__ */ u.jsxs("p", { className: "card-title flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsx(fT, { size: 15 }),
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
    /* @__PURE__ */ u.jsx("div", { className: "wp-col wp-col--2to3 gap-3", children: a.map((h) => /* @__PURE__ */ u.jsx(NA, { node: h, active: h.id === i, onPick: () => l(h.id) }, h.id)) })
  ] });
}
function jA(a, i) {
  const l = a.filter((f) => f.enabled).length;
  if (i) return { enabled: l, live: i.live };
  const r = a.filter((f) => f.enabled && f.telemetry?.live).length;
  return { enabled: l, live: r };
}
function NA({ node: a, active: i, onPick: l }) {
  const r = wn(a.id, "system"), f = wn(a.id, "gpus"), d = wn(a.id, "incus"), h = Ss(), m = lt.series(a.id, "memory.percent"), y = lt.series(a.id, "cpu.util"), x = Yk(a.id), v = r.status === "ok", g = x.severity === "crit" ? "crit" : x.severity === "warn" ? "warn" : cc(r.status, r.reason);
  return /* @__PURE__ */ u.jsxs(
    "button",
    {
      onClick: l,
      className: `wp-fleet-tile p-4 text-left ${i ? "is-active" : "neu-tile"}`,
      children: [
        /* @__PURE__ */ u.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
          /* @__PURE__ */ u.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ u.jsx("p", { className: "truncate text-[0.9rem] font-extrabold", children: a.name }),
            /* @__PURE__ */ u.jsxs("p", { className: "num mt-0.5 truncate text-[0.64rem] font-bold ink-3", children: [
              a.host || "local",
              " · ",
              a.mode
            ] })
          ] }),
          /* @__PURE__ */ u.jsx(
            Jt,
            {
              tone: g,
              text: x.alerts.length ? `${x.severity.toUpperCase()} · ${x.alerts.length}` : la(r.status, r.reason),
              pulse: v
            }
          )
        ] }),
        /* @__PURE__ */ u.jsxs("div", { className: "mt-3 grid grid-cols-2 gap-2.5", children: [
          /* @__PURE__ */ u.jsxs("div", { children: [
            /* @__PURE__ */ u.jsx("p", { className: "kpi text-[1.05rem]", style: { color: v ? "var(--ink)" : "var(--ink-3)" }, children: v ? `${pt(r.data.cpu_load_percent, 0)}%` : "—" }),
            /* @__PURE__ */ u.jsx("p", { className: "label", children: "cpu" }),
            /* @__PURE__ */ u.jsx("div", { className: "mt-1.5", children: /* @__PURE__ */ u.jsx(qa, { value: r.data?.cpu_load_percent ?? 0, tone: g === "idle" ? "idle" : "live", height: 5 }) })
          ] }),
          /* @__PURE__ */ u.jsxs("div", { children: [
            /* @__PURE__ */ u.jsx("p", { className: "kpi text-[1.05rem]", style: { color: v ? "var(--ink)" : "var(--ink-3)" }, children: v ? pt(r.data.memory?.percent, 0) + "%" : "—" }),
            /* @__PURE__ */ u.jsx("p", { className: "label", children: "ram" }),
            /* @__PURE__ */ u.jsx("div", { className: "mt-1.5", children: /* @__PURE__ */ u.jsx(qa, { value: r.data?.memory?.percent ?? 0, tone: v ? "ok" : "idle", height: 5 }) })
          ] })
        ] }),
        /* @__PURE__ */ u.jsxs("div", { className: "mt-3 grid grid-cols-3 gap-2", children: [
          /* @__PURE__ */ u.jsx(bd, { label: "gpu", value: f.status === "ok" ? `${f.data?.count ?? f.data?.gpus?.length ?? 0}` : "—", hint: f.data?.max_temp_c ? `${pt(f.data.max_temp_c, 0)}°` : "" }),
          /* @__PURE__ */ u.jsx(bd, { label: "incus", value: d.status === "ok" ? `${d.data?.summary?.running ?? 0}/${d.data?.summary?.total ?? d.data?.instances?.length ?? 0}` : "—", hint: d.data?.summary?.memory_bytes ? Ha(d.data.summary.memory_bytes, 0) : "" }),
          /* @__PURE__ */ u.jsx(
            bd,
            {
              label: "bmc",
              value: AA(a),
              hint: a.telemetry?.reasons?.bmc?.replace(/_/g, " ") ?? ""
            }
          )
        ] }),
        /* @__PURE__ */ u.jsxs("div", { className: "mt-3 grid grid-cols-2 gap-2", children: [
          /* @__PURE__ */ u.jsxs("div", { className: "neu-tile p-2", children: [
            /* @__PURE__ */ u.jsxs("span", { className: "label", children: [
              "cpu ",
              y.length,
              " pts"
            ] }),
            /* @__PURE__ */ u.jsx("div", { className: "mt-1 h-[26px]", children: /* @__PURE__ */ u.jsx(u1, { points: y, tone: "live" }) })
          ] }),
          /* @__PURE__ */ u.jsxs("div", { className: "neu-tile p-2", children: [
            /* @__PURE__ */ u.jsxs("span", { className: "label", children: [
              "ram ",
              m.length,
              " pts"
            ] }),
            /* @__PURE__ */ u.jsx("div", { className: "mt-1 h-[26px]", children: /* @__PURE__ */ u.jsx(u1, { points: m, tone: "ok" }) })
          ] })
        ] }),
        /* @__PURE__ */ u.jsxs("p", { className: "num mt-2 text-[0.62rem] font-bold ink-3", children: [
          a.telemetry?.history_keys ?? 0,
          " series · frame ",
          h.tickSeconds,
          "s cadence"
        ] })
      ]
    }
  );
}
function u1({ points: a, tone: i }) {
  const l = O.useRef(null), r = O.useMemo(() => {
    if (a.length < 2) return "";
    const f = a.map((y) => y[1]), d = Math.min(...f), m = Math.max(...f) - d || 1;
    return f.map((y, x) => `${x ? "L" : "M"}${x / (f.length - 1) * 100},${24 - (y - d) / m * 22}`).join(" ");
  }, [a]);
  return /* @__PURE__ */ u.jsx("svg", { ref: l, viewBox: "0 0 100 26", preserveAspectRatio: "none", className: "h-[26px] w-full", children: /* @__PURE__ */ u.jsx("path", { d: r, fill: "none", stroke: `var(--c-${i})`, strokeWidth: "1.6", strokeLinecap: "round", vectorEffect: "non-scaling-stroke" }) });
}
const kA = {
  not_configured: "n/a",
  no_data_yet: "no probe",
  endpoint_unreachable: "down",
  tool_missing: "no ipmitool"
};
function AA(a) {
  const i = a.telemetry?.sections?.bmc;
  if (i === "ok") return "live";
  if (!i) return "—";
  const l = a.telemetry?.reasons?.bmc;
  return l && kA[l] || "n/a";
}
function bd({ label: a, value: i, hint: l }) {
  return /* @__PURE__ */ u.jsxs("div", { className: "neu-tile px-2 py-1.5", children: [
    /* @__PURE__ */ u.jsx("p", { className: "num text-[0.85rem] font-extrabold leading-none", children: i }),
    /* @__PURE__ */ u.jsx("p", { className: "label mt-1", children: a }),
    l && /* @__PURE__ */ u.jsx("p", { className: "num text-[0.58rem] font-bold ink-3", children: l })
  ] });
}
function EA({
  node: a,
  snap: i
}) {
  if (!a) return null;
  const l = i?.sections?.system?.data?.hostname ?? i?.agent?.hostname ?? "unknown", r = i?.sections?.system?.source || "—";
  return /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3", children: [
    /* @__PURE__ */ u.jsx("p", { className: "label", children: "collection path" }),
    /* @__PURE__ */ u.jsx("p", { className: "mt-1 truncate text-[0.85rem] font-extrabold", children: a.mode }),
    /* @__PURE__ */ u.jsxs("p", { className: "num mt-1 text-[0.62rem] font-bold ink-3", children: [
      i?.collected_by ?? "backend in-process",
      " · source ",
      r,
      " ·",
      " ",
      "measured on ",
      l
    ] })
  ] });
}
function _A({ nodeId: a, node: i }) {
  const l = ln(a);
  l.version;
  const r = l.snapshot, f = Ss();
  return /* @__PURE__ */ u.jsxs(sn, { span: "wp-span-12", id: "card-pipeline", delay: 0.04, children: [
    /* @__PURE__ */ u.jsxs("div", { className: "mb-4 flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ u.jsx("p", { className: "card-title", children: "Collector pipeline" }),
      /* @__PURE__ */ u.jsx(
        Jt,
        {
          tone: f.status === "open" ? "live" : "warn",
          text: `${f.status.toUpperCase()} · ${r ? pt(r.duration_ms, 0) : "—"}ms`,
          pulse: f.status === "open"
        }
      )
    ] }),
    /* @__PURE__ */ u.jsx("div", { className: "space-y-2", children: bb.map((d) => {
      const h = r?.sections?.[d], m = cc(h?.status, h?.reason);
      return /* @__PURE__ */ u.jsxs("div", { className: "neu-tile flex items-center gap-3 px-3 py-2.5", children: [
        /* @__PURE__ */ u.jsx("span", { className: "h-1.5 w-1.5 shrink-0 rounded-full", style: { background: `var(--c-${m})` } }),
        /* @__PURE__ */ u.jsx("span", { className: "w-[92px] shrink-0 text-[0.74rem] font-extrabold", children: d }),
        /* @__PURE__ */ u.jsxs("span", { className: "min-w-0 flex-1 truncate text-[0.68rem] font-bold ink-3", children: [
          h?.source || "—",
          " ",
          h?.message ? `· ${h.message}` : ""
        ] }),
        /* @__PURE__ */ u.jsx(Jt, { tone: m, text: h?.status ?? "pending" })
      ] }, d);
    }) }),
    /* @__PURE__ */ u.jsxs("div", { className: "mt-4 wp-col wp-col--2 gap-2.5", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3", children: [
        /* @__PURE__ */ u.jsx("p", { className: "label", children: "series buffered" }),
        /* @__PURE__ */ u.jsx("p", { className: "kpi mt-1 text-[1.25rem] ink-live", children: Object.keys(l.summary ?? {}).length }),
        /* @__PURE__ */ u.jsxs("p", { className: "num mt-1 text-[0.62rem] font-bold ink-3", children: [
          "ring cap ",
          Math.round(f.historySeconds / Math.max(f.tickSeconds, 0.1)),
          " samples/series"
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3", children: [
        /* @__PURE__ */ u.jsx("p", { className: "label", children: "collection path" }),
        /* @__PURE__ */ u.jsx("p", { className: "mt-1 truncate text-[0.85rem] font-extrabold", children: i.mode }),
        /* @__PURE__ */ u.jsxs("p", { className: "num mt-1 text-[0.62rem] font-bold ink-3", children: [
          r?.collected_by ?? "backend in-process",
          " ·",
          " ",
          "measured on",
          " ",
          r?.sections?.system?.data?.hostname ?? r?.agent?.hostname ?? "unknown"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ u.jsx(aA, { nodeId: a })
  ] });
}
function MA({
  nodes: a,
  activeId: i,
  onPickNode: l,
  onEditNode: r
}) {
  const f = a.filter((d) => d.enabled && !d.agent_token_set && !d.has_agent_token);
  return /* @__PURE__ */ u.jsxs(sn, { span: "wp-span-12", id: "card-setup", delay: 0.05, children: [
    /* @__PURE__ */ u.jsxs("div", { className: "mb-4 flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ u.jsxs("p", { className: "card-title flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsx(La, { size: 15 }),
        " Node onboarding & tokens"
      ] }),
      /* @__PURE__ */ u.jsx(
        Jt,
        {
          tone: f.length ? "warn" : "ok",
          text: f.length ? `${f.length} need a token` : "all wired"
        }
      )
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "wp-col wp-col--2 gap-3", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3", children: [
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
      /* @__PURE__ */ u.jsxs("div", { className: "neu-inset p-3", children: [
        /* @__PURE__ */ u.jsx("p", { className: "label", children: "the token, and why it is not in a URL" }),
        /* @__PURE__ */ u.jsxs("p", { className: "mt-2 text-[0.72rem] font-bold ink-2", children: [
          "A node token is minted by ",
          /* @__PURE__ */ u.jsx("span", { className: "font-mono", children: "POST /api/nodes/<id>/token" }),
          " and shown",
          /* @__PURE__ */ u.jsx("span", { className: "num ink-warn", children: " once" }),
          " — it is not stored retrievably. The agent reads it from",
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
        /* @__PURE__ */ u.jsxs(
          "button",
          {
            onClick: () => {
              const d = a[0];
              d && r(d);
            },
            className: "neu-btn px-3 py-1.5 text-[0.68rem]",
            style: { color: "var(--c-live)" },
            children: [
              /* @__PURE__ */ u.jsx(rh, { size: 12 }),
              " Add Node / BMC"
            ]
          }
        )
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "wp-col wp-col--2 gap-2", children: [
        a.map((d) => {
          const h = d.enabled && (d.agent_token_set || d.has_agent_token), m = d.enabled && d.mode.startsWith("agent") && !h;
          return /* @__PURE__ */ u.jsxs(
            "button",
            {
              onClick: () => l(d.id),
              className: `neu-tile flex flex-col gap-1.5 p-3 text-left ${d.id === i ? "is-active" : ""}`,
              style: {
                borderColor: m ? "var(--c-warn)" : void 0
              },
              children: [
                /* @__PURE__ */ u.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                  /* @__PURE__ */ u.jsx("span", { className: "min-w-0 truncate text-[0.78rem] font-extrabold", children: d.name }),
                  /* @__PURE__ */ u.jsx(
                    Jt,
                    {
                      tone: m ? "warn" : d.enabled ? "ok" : "idle",
                      text: m ? "needs token" : d.enabled ? d.mode : "paused"
                    }
                  )
                ] }),
                /* @__PURE__ */ u.jsxs("p", { className: "num truncate text-[0.64rem] font-bold ink-3", children: [
                  d.host || "local",
                  " · port ",
                  d.agent_port ?? 8091,
                  d.bmc_host ? ` · bmc ${d.bmc_host}` : ""
                ] }),
                /* @__PURE__ */ u.jsx("div", { className: "mt-1 flex flex-wrap items-center gap-2", children: /* @__PURE__ */ u.jsx(
                  "button",
                  {
                    onClick: (y) => {
                      y.stopPropagation(), r(d);
                    },
                    className: "neu-btn px-2.5 py-1 text-[0.64rem]",
                    style: { color: "var(--ink-2)" },
                    children: "edit · rotate token"
                  }
                ) })
              ]
            },
            d.id
          );
        }),
        !a.length && /* @__PURE__ */ u.jsx("p", { className: "rounded-[14px] p-3 text-[0.78rem] font-bold ink-3 neu-inset", children: "No nodes registered yet — add one under “+ Add Node / BMC”." })
      ] })
    ] })
  ] });
}
const Gh = "workstation-pulse.sidecar.v1";
function Xh(a) {
  const i = a.trim();
  if (!i) return null;
  let l;
  try {
    l = new URL(/^[a-z]+:\/\//i.test(i) ? i : `http://${i}`);
  } catch {
    return null;
  }
  return l.protocol !== "http:" && l.protocol !== "https:" ? null : l.origin;
}
function $h() {
  try {
    const a = localStorage.getItem(Gh), i = a ? JSON.parse(a) : {};
    return i && typeof i == "object" ? i : {};
  } catch {
    return {};
  }
}
function nc(a) {
  const i = $h()[a];
  return i ? { origin: i, savedAt: 0 } : null;
}
function wb(a, i) {
  const l = Xh(i);
  if (!l) return null;
  const r = $h();
  r[a] = l;
  try {
    localStorage.setItem(Gh, JSON.stringify(r));
  } catch {
  }
  return { origin: l, savedAt: Date.now() };
}
function CA(a) {
  const i = $h();
  delete i[a];
  try {
    localStorage.setItem(Gh, JSON.stringify(i));
  } catch {
  }
}
const Sb = [8443, 8543, 8090, 9090], zA = /* @__PURE__ */ new Set([8443, 8543]);
function OA(a, i) {
  return zA.has(a) ? ["https"] : i ? ["https"] : ["http"];
}
function Tb(a, i, l = [], r = Sb, f = []) {
  const d = a === "https:", h = [...new Set([i, "localhost", ...l].filter(Boolean))], m = [];
  for (const y of f)
    /^https?:\/\//i.test(y) && !m.includes(y) && m.push(y.replace(/\/+$/, ""));
  for (const y of h)
    for (const x of r)
      for (const v of OA(x, d)) {
        const g = `${v}://${y}:${x}`;
        m.includes(g) || m.push(g);
      }
  return m;
}
function jb() {
  const a = "".trim();
  return a ? Xh(a) : null;
}
function Nb() {
  const a = [jb(), window.location.origin].filter(Boolean);
  return Tb(
    window.location.protocol,
    window.location.hostname,
    [],
    Sb,
    a
  );
}
function f1(a, i) {
  return jb() ?? Tb(a, i)[0] ?? "http://127.0.0.1:8090";
}
function kb(a) {
  const i = Xh(a.targetOrigin);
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
  const l = new URL(i).hostname, r = /^(127\.\d+|localhost|\[::1\]|::1|\[::ffff:)/i.test(l);
  return a.pageProtocol === "https:" && i.startsWith("http://") && !r && i !== a.pageOrigin ? {
    allowed: !1,
    origin: i,
    code: "cleartext",
    reason: `${i} is a remote cleartext endpoint. Run the collector on this machine, or reach it over https (reverse proxy / TLS) so the browser can also open the wss telemetry stream.`
  } : { allowed: !0, origin: i };
}
async function d1(a, i) {
  const l = kb({
    pageProtocol: location.protocol,
    pageOrigin: location.origin,
    targetOrigin: a
  });
  if (!l.allowed)
    return {
      state: "rejected",
      cause: l.code === "origin" ? "origin" : "policy",
      origin: l.origin,
      detail: l.reason
    };
  const r = l.origin, f = new AbortController(), d = setTimeout(() => f.abort(), 4e3);
  try {
    const h = await fetch(`${r}/api/health`, { signal: f.signal, mode: "cors" });
    if (!h.ok)
      return {
        state: "unreachable",
        cause: "denied",
        origin: r,
        httpStatus: h.status,
        detail: `GET /api/health responded ${h.status}`
      };
    const m = await h.json().catch(() => ({}));
    return !m || m.status !== "ok" ? {
      state: "unreachable",
      cause: "protocol",
      origin: r,
      httpStatus: h.status,
      detail: "the service answered but is not reporting status ok."
    } : { state: "ready", info: m, origin: r, detail: `${r}`, coverage: DA(m) };
  } catch (h) {
    const m = h?.name === "AbortError", y = /^(127(\.\d+){3}|localhost|\[::1\])$/.test(
      new URL(r).hostname
    ), x = m ? `${r}/api/health timed out after 4s — the service accepted no response in time.` : `the browser could not open a connection to ${r}.`;
    return {
      state: "unreachable",
      // fetch() reports every transport failure as a bare TypeError, so a
      // rejected TLS handshake cannot be separated from a refused socket from
      // here; the UI says what was measured and lists both readings.
      cause: m ? "timeout" : "unreachable",
      origin: r,
      tlsHint: !m && r.startsWith("https:") ? "tls" : void 0,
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
let Ml = null;
const RA = /* @__PURE__ */ new Set();
function Ab() {
  return globalThis;
}
function ah(a) {
  Ml = { origin: a, token: (Ml?.token ?? 0) + 1 }, Ab().__WP_TRANSPORT__ = Ml;
  for (const i of RA) i(Ml.token);
}
function VA() {
  Ml = null, delete Ab().__WP_TRANSPORT__;
}
function LA(a, i, l) {
  const r = /* @__PURE__ */ new Set();
  if ((l === "mixed-content" || l === "cleartext") && r.add("mixed"), uc(i) && r.add("loopback"), a)
    for (const f of UA(a)) r.add(f);
  else
    r.add("start");
  return r;
}
function UA(a) {
  switch (a.cause ?? Eb(a)) {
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
function BA(a) {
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
function HA(a) {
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
function qA(a) {
  const i = a.origin ?? "";
  if (a.state === "ready") {
    const l = a.info?.nodes?.length ?? 0;
    return {
      headline: `${i} answered GET /api/health with status ok.`,
      notes: l ? [] : ["No nodes are registered on this collector yet — the dashboard will open, but it has nothing to draw."]
    };
  }
  if (a.state === "probing")
    return { headline: `GET ${i}/api/health has not answered yet.`, notes: [] };
  switch (a.cause ?? Eb(a)) {
    case "policy":
      return {
        headline: `The browser refused to open ${i} — no request left this page.`,
        notes: [
          "An https page can only reach an https origin: mixed-content blocking stops the fetch and the wss telemetry stream together, so the collector never sees the attempt."
        ],
        action: "Use the collector's https origin (the TLS bridge), or open Canvas over http on the machine that serves the collector."
      };
    case "denied": {
      const l = a.httpStatus ?? 0, r = [`The collector answered HTTP ${l} on ${i}/api/health.`];
      return l === 401 || l === 403 ? (r.push(
        "Something in front of that origin is demanding a credential before it will answer. /api/health itself is not an admin-guarded route, so this is the TLS bridge or another proxy refusing the request — not the collector asking for the admin token."
      ), r.push(
        "The App keeps no credential of its own. The collector admin token, when a guarded route needs one, is pasted once per tab in the dashboard (Add Node / BMC) and travels only as an X-Admin-Token header — never in a URL."
      ), {
        headline: `${i} is reachable, but ${l === 401 ? "it asked for a credential" : "it refused the request"}.`,
        notes: r,
        action: "Check what is terminating TLS on that port; a bridge that requires client auth has to be configured, not worked around here."
      }) : l === 503 ? (r.push(
        "A 503 here means the collector is bound to a network interface without WP_ADMIN_TOKEN set, so it refuses rather than leaving configuration open. That is a server-side setting; no token will satisfy it."
      ), { headline: `${i} is reachable but has its admin guard misconfigured.`, notes: r, action: "Set WP_ADMIN_TOKEN on the collector, or bind it to 127.0.0.1 and front it with the TLS proxy." }) : { headline: `${i} answered, but not with a usable health response.`, notes: r, action: "Check the collector log for what served that status." };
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
function Eb(a) {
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
function YA(a) {
  return a ? new Date(a).toLocaleTimeString([], { hour12: !1, hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "—";
}
const h1 = "wp-app-theme";
function GA(a) {
  return fA({
    apply: (i) => {
      a.dataset.theme = i;
      try {
        localStorage.setItem(h1, i);
      } catch {
      }
    },
    read: () => {
      try {
        const i = localStorage.getItem(h1);
        return i === "light" || i === "dark" ? i : null;
      } catch {
        return null;
      }
    }
  }), Yh();
}
const _b = 3, XA = [2e3, 5e3, 1e4];
function $A({ host: a, route: i, navigate: l }) {
  const r = a.backend.id, [f, d] = O.useState(() => {
    const g = nc(r);
    return g ? { kind: "probing", origin: g.origin, attempt: { at: Date.now(), via: "saved origin", origin: g.origin } } : { kind: "unknown" };
  }), [h, m] = O.useState(0), y = O.useRef(!0);
  O.useEffect(() => (y.current = !0, () => {
    y.current = !1;
  }), []);
  const x = O.useCallback(
    async (g, w = "typed origin", T) => {
      const A = { at: Date.now(), via: w, origin: g, retry: T };
      d({ kind: "probing", origin: g, attempt: A });
      const k = await d1(g);
      y.current && (k.state === "ready" ? (ah(g), d({ kind: "ready", binding: { origin: g, savedAt: Date.now() }, probe: k, attempt: A })) : d({ kind: "failed", origin: g, probe: k, attempt: A }));
    },
    []
  ), v = O.useCallback(async () => {
    const g = Nb(), w = { at: Date.now(), via: "port scan", origin: g[0] };
    d({ kind: "probing", origin: g[0], attempt: w });
    const T = await Promise.all(g.map(async (C) => ({ origin: C, probe: await d1(C) })));
    if (!y.current) return;
    const A = T.map((C) => ({ origin: C.origin, state: C.probe.state })), k = T.find((C) => C.probe.state === "ready");
    if (k)
      ah(k.origin), d({ kind: "ready", binding: { origin: k.origin, savedAt: Date.now() }, probe: k.probe, attempt: { ...w, origin: k.origin, scan: A } });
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
    const g = nc(r);
    if (!g) {
      v();
      return;
    }
    x(g.origin, "saved origin");
  }, [r, x, v]), O.useEffect(() => {
    if (f.kind !== "failed" || f.attempt.via !== "saved origin" || h >= _b) return;
    const g = f.origin, w = setTimeout(() => {
      const T = h + 1;
      m(T), x(g, "saved origin", T);
    }, XA[h]);
    return () => clearTimeout(w);
  }, [f, h, x]), f.kind === "ready" ? /* @__PURE__ */ u.jsx(
    ZA,
    {
      host: a,
      route: i,
      navigate: l,
      binding: f.binding,
      probe: f.probe,
      onRecheck: () => {
        x(f.binding.origin);
      },
      onDisconnect: () => {
        CA(r), d({ kind: "unknown" });
      }
    }
  ) : /* @__PURE__ */ u.jsx(
    PA,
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
        const w = wb(r, g);
        w && x(w.origin, "typed origin");
      }
    }
  );
}
function ZA({
  host: a,
  route: i,
  navigate: l,
  binding: r,
  probe: f,
  onRecheck: d,
  onDisconnect: h
}) {
  const [m, y] = O.useState([]), [x, v] = O.useState(!1);
  O.useEffect(() => (nc(a.backend.id) || wb(a.backend.id, r.origin), ah(r.origin), () => lt.stopStalenessTimer()), [r.origin, a.backend.id]), O.useEffect(() => {
    let H = !1;
    return v(!1), vn("/api/nodes").then((K) => {
      H || (y(K.nodes), v(!0));
    }).catch(() => {
      H || (y([]), v(!0));
    }), () => {
      H = !0;
    };
  }, [r.origin]);
  const g = Ss(), w = g.status === "open" ? "live" : g.status === "reconnecting" ? "warn" : "idle", T = g.status !== "open" ? `stream ${g.status}` : g.lastTickAt ? `streaming · ${As(g.lastTickAt)}` : "stream open · no frame yet", A = g.coverage ?? (f.info?.coverage ? {
    enabled: f.info.coverage.enabled ?? 0,
    live: f.info.coverage.live ?? 0
  } : null), k = m.filter(
    (H) => H.enabled && !H.agent_token_set && !H.has_agent_token
  ), C = `/extensions/${a.extension.name}${QA()}`, V = i.split("/").filter(Boolean), q = V.length === 0 || m.some((H) => H.id === V[0]) || m.length === 0, L = k.length > 0 ? /* @__PURE__ */ u.jsx("div", { className: "px-5 pt-4", children: /* @__PURE__ */ u.jsxs("div", { className: "wp-empty-note flex flex-col gap-2", children: [
    /* @__PURE__ */ u.jsxs("p", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ u.jsx(La, { size: 13, className: "inline" }),
      k.length,
      " enabled node",
      k.length === 1 ? "" : "s",
      " have no agent token, so the collector refuses them with ",
      /* @__PURE__ */ u.jsx("span", { className: "num", children: "403" }),
      " and the fleet shows",
      /* @__PURE__ */ u.jsx("span", { className: "num", children: "UNAUTHORIZED" }),
      "."
    ] }),
    /* @__PURE__ */ u.jsx("ul", { className: "ml-3 space-y-1", children: k.map((H) => /* @__PURE__ */ u.jsxs("li", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ u.jsx(
        "button",
        {
          onClick: () => l(`${C}/${H.id}`),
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
      /* @__PURE__ */ u.jsx("span", { className: "num text-[0.72rem] font-bold", style: { color: "var(--ink-2)" }, children: r.origin }),
      /* @__PURE__ */ u.jsx(
        Jt,
        {
          tone: f.state === "ready" ? "live" : "warn",
          text: `${m.length || f.info?.nodes?.length || 0} nodes`
        }
      ),
      /* @__PURE__ */ u.jsx(
        Jt,
        {
          tone: w,
          text: T,
          pulse: g.status === "open"
        }
      ),
      A && /* @__PURE__ */ u.jsx(
        Jt,
        {
          tone: A.live ? "ok" : "warn",
          text: `${A.live}/${A.enabled} reporting`
        }
      ),
      /* @__PURE__ */ u.jsxs("span", { className: "num text-[0.68rem] font-bold", style: { color: "var(--ink-3)" }, children: [
        "tick ",
        pt(g.tickSeconds ?? f.info?.tick_seconds ?? 1.5, 2),
        "s · ring",
        " ",
        Math.round((g.historySeconds ?? f.info?.history_seconds ?? 1800) / 60),
        "m"
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "ml-auto flex items-center gap-2", children: [
        /* @__PURE__ */ u.jsxs("button", { onClick: d, className: "neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem]", style: { color: "var(--c-live)" }, children: [
          /* @__PURE__ */ u.jsx(Yl, { size: 12 }),
          " recheck"
        ] }),
        /* @__PURE__ */ u.jsxs("button", { onClick: () => l(C), className: "neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem]", style: { color: "var(--ink-2)" }, children: [
          /* @__PURE__ */ u.jsx(Ts, { size: 12 }),
          " fleet"
        ] }),
        /* @__PURE__ */ u.jsxs("button", { onClick: h, className: "neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem]", style: { color: "var(--c-crit)" }, children: [
          /* @__PURE__ */ u.jsx(w1, { size: 12 }),
          " forget"
        ] })
      ] })
    ] }),
    x && m.length === 0 && /* @__PURE__ */ u.jsx("div", { className: "px-5 pt-4", children: /* @__PURE__ */ u.jsxs("p", { className: "wp-empty-note", children: [
      /* @__PURE__ */ u.jsx(x1, { size: 13, className: "inline" }),
      " the collector at",
      " ",
      /* @__PURE__ */ u.jsx("span", { className: "num", children: r.origin }),
      " is answering, but no node is registered on it yet — there is nothing to stream. Register one under “+ Add Node / BMC”, or point a host agent at it."
    ] }) }),
    !q && /* @__PURE__ */ u.jsx("div", { className: "px-5 pt-4", children: /* @__PURE__ */ u.jsxs("p", { className: "wp-probe-error", children: [
      /* @__PURE__ */ u.jsx(La, { size: 13, className: "inline" }),
      " unknown route",
      " ",
      /* @__PURE__ */ u.jsxs("span", { className: "num", children: [
        "/",
        i
      ] }),
      " — no node with that id.",
      " ",
      /* @__PURE__ */ u.jsx("button", { onClick: () => l(C), className: "underline", children: "back to the fleet" })
    ] }) }),
    /* @__PURE__ */ u.jsx(wA, { focusNodeId: i.split("/")[0] || null, onboarding: L })
  ] });
}
const KA = "/pulse";
function QA(a) {
  return KA;
}
function PA({ host: a, connection: i, onProbe: l, onScan: r, onSave: f }) {
  const d = nc(a.backend.id), h = i.kind === "probing" || i.kind === "failed" ? i.origin : d?.origin ?? f1(window.location.protocol, window.location.hostname), [m, y] = O.useState(h), [x, v] = O.useState(() => Yh()), g = f1(window.location.protocol, window.location.hostname), w = i.kind === "probing", T = i.kind === "failed" || i.kind === "ready" ? i.probe : null, A = i.kind === "unknown" ? null : i.attempt, k = i.kind === "ready" ? i.binding.origin : i.kind === "probing" || i.kind === "failed" ? i.origin : null, C = BA(T), V = kb({
    pageProtocol: window.location.protocol,
    pageOrigin: window.location.origin,
    targetOrigin: m
  }), q = T ? qA(T) : null, L = LA(T, m, V.code), H = Nb();
  return /* @__PURE__ */ u.jsxs("div", { className: "wp-connect", children: [
    /* @__PURE__ */ u.jsxs("header", { className: "wp-connect-head", children: [
      /* @__PURE__ */ u.jsx(
        "span",
        {
          className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-tile neu-tile",
          style: { color: "var(--c-live)" },
          children: /* @__PURE__ */ u.jsx(gn, { size: 18 })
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
            const K = x === "dark" ? "light" : "dark";
            v(K), xb(K);
          },
          title: "toggle theme",
          "aria-label": `switch to the ${x === "dark" ? "light" : "dark"} theme`,
          className: "neu-btn wp-theme-toggle inline-flex h-9 w-9 shrink-0 items-center justify-center",
          children: x === "dark" ? /* @__PURE__ */ u.jsx(b1, { size: 14, style: { color: "var(--c-warn)" } }) : /* @__PURE__ */ u.jsx(y1, { size: 14, style: { color: "var(--c-live)" } })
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
            onChange: (K) => y(K.target.value),
            onKeyDown: (K) => {
              K.key === "Enter" && f(m);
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
            children: JA(V, m)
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
              onClick: () => l(m),
              disabled: w || !V.allowed,
              title: V.allowed ? "probe this origin without saving it" : V.reason ?? "origin not usable from this page",
              className: "neu-btn inline-flex items-center gap-2 px-4 py-2.5 text-[0.75rem]",
              style: { color: "var(--ink-2)" },
              children: [
                /* @__PURE__ */ u.jsx(Yl, { size: 13, className: w ? "spin-slow" : void 0 }),
                " test"
              ]
            }
          ),
          /* @__PURE__ */ u.jsxs(
            "button",
            {
              onClick: r,
              disabled: w,
              className: "neu-btn inline-flex items-center gap-2 px-4 py-2.5 text-[0.75rem]",
              style: { color: "var(--ink-2)" },
              title: `probe ${H.length} likely origins instead of typing one`,
              children: [
                /* @__PURE__ */ u.jsx(CT, { size: 13 }),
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
            icon: /* @__PURE__ */ u.jsx(x1, { size: 13 }),
            title: "Connection status",
            right: /* @__PURE__ */ u.jsx(Jt, { tone: C.tone, text: C.label, pulse: w })
          }
        ),
        /* @__PURE__ */ u.jsxs("dl", { className: "wp-status-list", children: [
          /* @__PURE__ */ u.jsx(Al, { label: "tried", children: k ? /* @__PURE__ */ u.jsx("span", { className: "num break-all", children: k }) : /* @__PURE__ */ u.jsx("span", { className: "ink-3", children: "nothing yet" }) }),
          /* @__PURE__ */ u.jsx(Al, { label: "how", children: A ? /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
            A.via,
            A.retry ? ` · automatic retry ${A.retry}/${_b}` : "",
            A.scan ? /* @__PURE__ */ u.jsxs("span", { className: "ink-3", children: [
              " · ",
              A.scan.length,
              " origins probed"
            ] }) : null
          ] }) : /* @__PURE__ */ u.jsx("span", { className: "ink-3", children: "—" }) }),
          /* @__PURE__ */ u.jsx(Al, { label: "when", children: A ? /* @__PURE__ */ u.jsxs("span", { className: "num", children: [
            YA(A.at),
            w ? "" : ` · ${As(A.at / 1e3)}`
          ] }) : /* @__PURE__ */ u.jsx("span", { className: "ink-3", children: "—" }) }),
          /* @__PURE__ */ u.jsx(Al, { label: "measured", children: i.kind === "unknown" ? /* @__PURE__ */ u.jsx("span", { className: "ink-3", children: "no probe has run since this page opened" }) : w ? /* @__PURE__ */ u.jsx("span", { style: { color: "var(--c-live)" }, children: "GET /api/health …" }) : /* @__PURE__ */ u.jsx("span", { style: { color: nn[C.tone] }, children: q?.headline }) }),
          T?.httpStatus !== void 0 && /* @__PURE__ */ u.jsx(Al, { label: "http", children: /* @__PURE__ */ u.jsx("span", { className: "num", children: T.httpStatus }) })
        ] }),
        q && T?.state === "ready" && q.notes.length > 0 && /* @__PURE__ */ u.jsx("ul", { className: "wp-status-notes", children: q.notes.map((K, Y) => /* @__PURE__ */ u.jsx("li", { children: K }, Y)) }),
        A?.scan && /* @__PURE__ */ u.jsxs("details", { className: "wp-details", children: [
          /* @__PURE__ */ u.jsxs("summary", { children: [
            /* @__PURE__ */ u.jsx(sh, { size: 12 }),
            /* @__PURE__ */ u.jsx("span", { children: "what the scan measured" })
          ] }),
          /* @__PURE__ */ u.jsx("ul", { className: "wp-scan-list", children: A.scan.map((K) => /* @__PURE__ */ u.jsxs("li", { children: [
            /* @__PURE__ */ u.jsx("span", { className: "num truncate", children: K.origin }),
            /* @__PURE__ */ u.jsx("span", { className: K.state === "ready" ? "ink-ok" : K.state === "rejected" ? "ink-warn" : "ink-3", children: HA(K.state) })
          ] }, K.origin)) })
        ] }),
        q?.action && /* @__PURE__ */ u.jsxs("p", { className: "wp-next-step", children: [
          /* @__PURE__ */ u.jsx("span", { className: "label", children: "next step" }),
          /* @__PURE__ */ u.jsx("span", { children: q.action })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "neu-tile wp-connect-help", "aria-labelledby": "wp-help-title", children: [
      /* @__PURE__ */ u.jsx(wd, { id: "wp-help-title", step: "03", icon: /* @__PURE__ */ u.jsx(FS, { size: 13 }), title: "Troubleshooting" }),
      /* @__PURE__ */ u.jsxs("div", { className: "wp-help-grid", children: [
        q && T?.state !== "ready" && /* @__PURE__ */ u.jsx(
          Ln,
          {
            id: "failure",
            icon: /* @__PURE__ */ u.jsx(La, { size: 12 }),
            title: FA(T),
            open: L.has("mixed") || L.has("loopback") || L.has("bridge"),
            children: q.notes.map((K, Y) => /* @__PURE__ */ u.jsx("p", { className: "mt-1.5", children: K }, Y))
          },
          `${T?.cause ?? ""}:${T?.httpStatus ?? ""}`
        ),
        /* @__PURE__ */ u.jsx(Ln, { id: "loopback", icon: /* @__PURE__ */ u.jsx(Ts, { size: 12 }), title: "127.0.0.1 is the browser's machine", relevant: L.has("loopback"), children: /* @__PURE__ */ u.jsxs("p", { children: [
          "A failed loopback probe says nothing about the collector host: in this page",
          " ",
          /* @__PURE__ */ u.jsx("span", { className: "num", children: "127.0.0.1" }),
          " is the machine rendering Canvas. Run the collector where the browser is, or enter that host's own address."
        ] }) }),
        /* @__PURE__ */ u.jsx(
          Ln,
          {
            id: "mixed",
            icon: /* @__PURE__ */ u.jsx(La, { size: 12 }),
            title: "https page cannot reach an http collector",
            relevant: L.has("mixed"),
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
          Ln,
          {
            id: "bridge",
            icon: /* @__PURE__ */ u.jsx(If, { size: 12 }),
            title: "Reaching a collector across the LAN (https / wss)",
            relevant: L.has("bridge"),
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
        /* @__PURE__ */ u.jsxs(Ln, { id: "cert", icon: /* @__PURE__ */ u.jsx(If, { size: 12 }), title: "This browser does not trust the bridge CA", relevant: L.has("cert"), children: [
          /* @__PURE__ */ u.jsx("p", { children: "A local TLS front end signs with its own CA, so the name can be correct and the browser still refuses. Nothing in the App can fix that, and it will not try: no verification bypass, no cleartext fallback. Import the CA into this browser and retest." }),
          /* @__PURE__ */ u.jsx("pre", { className: "num", children: `# where the root lives (rootless install, on the collector host)
~/.local/share/workstation-pulse/ca/workstation-pulse-ca.crt

# Debian/Ubuntu system store (Chrome on Linux reads it)
sudo cp workstation-pulse-ca.crt /usr/local/share/ca-certificates/ && sudo update-ca-certificates

# or per-user for Firefox: Settings > Privacy > Certificates > Authorities > Import` }),
          /* @__PURE__ */ u.jsx("p", { className: "mt-1.5", children: "A hostname the certificate does not name is a different fault: the front end must be installed knowing the exact address you type. Tailscale Serve (or any real CA) avoids the import entirely." })
        ] }),
        /* @__PURE__ */ u.jsx(Ln, { id: "guard", icon: /* @__PURE__ */ u.jsx(If, { size: 12 }), title: "401 / 403 / 503 from the collector", relevant: L.has("guard"), children: /* @__PURE__ */ u.jsxs("p", { children: [
          "Reading the dashboard does not need a credential. If a route refuses, the admin token is pasted once per tab in the dashboard under “+ Add Node / BMC” and travels only as an",
          " ",
          /* @__PURE__ */ u.jsx("span", { className: "num", children: "X-Admin-Token" }),
          " header — never in a URL, and never on this screen. A 503 means the collector is bound to a network interface with ",
          /* @__PURE__ */ u.jsx("span", { className: "num", children: "WP_ADMIN_TOKEN" }),
          " unset, which is fixed on the server, not here."
        ] }) }),
        /* @__PURE__ */ u.jsxs(
          Ln,
          {
            id: "scan",
            icon: /* @__PURE__ */ u.jsx(oh, { size: 12 }),
            title: `What “scan” probes (${H.length} origins)`,
            relevant: L.has("scan"),
            children: [
              /* @__PURE__ */ u.jsx("ul", { className: "wp-scan-candidates", children: H.map((K) => /* @__PURE__ */ u.jsx("li", { children: /* @__PURE__ */ u.jsx("span", { className: "num", children: K }) }, K)) }),
              /* @__PURE__ */ u.jsx("p", { className: "mt-1.5", children: "This page's own origin first — mounting the collector there removes CORS, the Private Network Access preflight and the extra CA in one go — then this page's host and localhost across the ports a collector or its TLS bridge may listen on. An https page only ever gets https candidates, because a cleartext one could never connect." })
            ]
          }
        ),
        /* @__PURE__ */ u.jsxs(Ln, { id: "start", icon: /* @__PURE__ */ u.jsx(Td, { size: 12 }), title: "Start the collector", relevant: L.has("start"), children: [
          /* @__PURE__ */ u.jsx("pre", { className: "num", children: `cd <repo>/workstation-pulse
./run.sh            # build + serve on :8090` }),
          /* @__PURE__ */ u.jsxs("p", { className: "mt-1.5", children: [
            "or ",
            /* @__PURE__ */ u.jsx("span", { className: "num", children: "cd backend && uvicorn app.main:app --port 8090" }),
            "."
          ] })
        ] }),
        /* @__PURE__ */ u.jsxs(Ln, { id: "agent", icon: /* @__PURE__ */ u.jsx(Td, { size: 12 }), title: "Telemetry from another machine", relevant: L.has("agent"), children: [
          /* @__PURE__ */ u.jsx("pre", { className: "num", children: `sudo ./deploy/install.sh   # TLS bridge + systemd services
python3 backend/agent/host-agent.py \\
  --node-id my-workstation \\
  --server ${m} --no-serve   # token via WP_NODE_TOKEN, never --token` }),
          /* @__PURE__ */ u.jsxs("p", { className: "mt-1.5", children: [
            /* @__PURE__ */ u.jsx("span", { className: "num", children: "deploy/workstation-pulse-agent.service" }),
            " is the systemd unit; host agents present the per-node token created under “+ Add Node / BMC”."
          ] })
        ] }),
        /* @__PURE__ */ u.jsxs(Ln, { id: "why", icon: /* @__PURE__ */ u.jsx(Av, { size: 12 }), title: "How this App connects", relevant: L.has("why"), children: [
          /* @__PURE__ */ u.jsxs("p", { children: [
            "Workstation Pulse is a Sidecar-backed App. The Canvas Extensions API host (API 1) exposes authenticated Agent Server requests, but this Agent Server does not advertise the managed-backend bridge (",
            /* @__PURE__ */ u.jsx("span", { className: "num", children: "canvas_app_backend_bridge_v1" }),
            "), so the App cannot run or proxy the collector for you. The browser opens the WebSocket and REST connection directly to the origin above — an explicitly deployment-specific capability, not portable host API 1 behaviour."
          ] }),
          /* @__PURE__ */ u.jsxs("p", { className: "mt-2", children: [
            "The same dashboard is available standalone at the service origin:",
            " ",
            V.allowed ? /* @__PURE__ */ u.jsxs("a", { className: "inline-flex items-center gap-1 underline", href: V.origin, target: "_blank", rel: "noreferrer", children: [
              /* @__PURE__ */ u.jsx(Av, { size: 12 }),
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
  icon: l,
  title: r,
  right: f
}) {
  return /* @__PURE__ */ u.jsxs("div", { className: "wp-section-head", children: [
    /* @__PURE__ */ u.jsx("span", { className: "wp-section-step num", children: i }),
    /* @__PURE__ */ u.jsx("span", { style: { color: "var(--c-live)" }, children: l }),
    /* @__PURE__ */ u.jsx("h3", { id: a, className: "card-title", children: r }),
    f
  ] });
}
function Al({ label: a, children: i }) {
  return /* @__PURE__ */ u.jsxs("div", { className: "wp-status-row", children: [
    /* @__PURE__ */ u.jsx("dt", { className: "label", children: a }),
    /* @__PURE__ */ u.jsx("dd", { className: "text-[0.74rem] font-bold", style: { color: "var(--ink)" }, children: i })
  ] });
}
function Ln({
  id: a,
  icon: i,
  title: l,
  open: r,
  relevant: f,
  children: d
}) {
  return /* @__PURE__ */ u.jsxs(
    "details",
    {
      className: `wp-help-item${f ? " is-relevant" : ""}`,
      id: `wp-help-${a}`,
      open: r,
      children: [
        /* @__PURE__ */ u.jsxs("summary", { children: [
          /* @__PURE__ */ u.jsx(sh, { size: 12 }),
          /* @__PURE__ */ u.jsx("span", { style: { color: "var(--ink-2)" }, children: i }),
          /* @__PURE__ */ u.jsx("span", { children: l })
        ] }),
        /* @__PURE__ */ u.jsx("div", { className: "wp-help-body", children: d })
      ]
    }
  );
}
function JA(a, i) {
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
function FA(a) {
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
const WA = "data-wp-style";
function IA(a, i) {
  const { container: l, path: r, navigate: f } = i, d = document.createElement("style");
  d.setAttribute(WA, a.extension.name), d.textContent = VS, document.head.append(d);
  const h = document.createElement("div");
  h.className = "wp-app", l.append(h);
  const m = document.createElement("div");
  m.className = "wp-root";
  const y = GA(m);
  m.dataset.theme = y, h.append(m);
  let x = RS.createRoot(m);
  return x.render(
    /* @__PURE__ */ u.jsx(O.StrictMode, { children: /* @__PURE__ */ u.jsx($A, { host: a, route: r, navigate: f }) })
  ), r.split("/")[0], () => {
    x?.unmount(), x = null, lt.reset(), VA(), d.remove(), h.remove();
  };
}
function eE(a) {
  if (a.apiVersion !== "1")
    throw new Error(
      `Workstation Pulse requires Agent Canvas host API 1 (this host reports ${JSON.stringify(a.apiVersion)}).`
    );
  const i = a.registerPage(
    "pulse",
    (l) => IA(a, l)
  );
  return () => {
    i();
  };
}
export {
  eE as activate
};
