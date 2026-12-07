package main

import (
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"os"
	"runtime"
)

func main() {
	if err := run(os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "ERROR:", err)
		os.Exit(1)
	}
}
func printJSON(v any) error {
	b, e := json.MarshalIndent(v, "", "  ")
	if e == nil {
		fmt.Println(string(b))
	}
	return e
}
func required(values ...string) error {
	for _, v := range values {
		if v == "" {
			return errors.New("missing required flags; use -h for command options")
		}
	}
	return nil
}
func run(args []string) error {
	if len(args) == 0 {
		return errors.New("usage: ocs-updater <keygen|pack|publish-catalog|inspect|install|status|recover> [flags]")
	}
	fs := flag.NewFlagSet(args[0], flag.ContinueOnError)
	switch args[0] {
	case "keygen":
		private := fs.String("private", "", "private key path (keep off nodes)")
		public := fs.String("public", "", "public key path")
		if e := fs.Parse(args[1:]); e != nil {
			return e
		}
		if e := required(*private, *public); e != nil {
			return e
		}
		return keygen(*private, *public)
	case "pack":
		payload := fs.String("payload", "", "directory containing built release")
		out := fs.String("out", "", "output .ocs file")
		key := fs.String("private-key", "", "release signing key")
		m := Manifest{Format: 1, Application: "OCS", Type: "application"}
		fs.StringVar(&m.Version, "version", "", "release version")
		fs.IntVar(&m.Sequence, "sequence", 0, "release sequence")
		fs.StringVar(&m.Platform, "platform", runtime.GOOS, "target OS")
		fs.StringVar(&m.Arch, "arch", runtime.GOARCH, "target architecture")
		fs.IntVar(&m.MinSequence, "min-sequence", 0, "minimum installed sequence")
		fs.IntVar(&m.MinSchema, "min-schema", 0, "minimum schema")
		fs.IntVar(&m.Schema, "schema", 0, "target schema")
		fs.StringVar(&m.Entrypoint, "entrypoint", "", "relative executable inside payload")
		if e := fs.Parse(args[1:]); e != nil {
			return e
		}
		if e := required(*payload, *out, *key, m.Version, m.Entrypoint); e != nil {
			return e
		}
		if e := pack(*payload, *out, *key, m); e != nil {
			return e
		}
		fmt.Println("Created signed package:", *out)
		return nil
	case "publish-catalog":
		packagePath := fs.String("package", "", "signed package .ocs")
		private := fs.String("private-key", "", "release signing key")
		public := fs.String("public-key", "", "trusted release public key")
		out := fs.String("out", "", "Central publish directory")
		changelog := fs.String("changelog", "", "release notes")
		if e := fs.Parse(args[1:]); e != nil {
			return e
		}
		if e := required(*packagePath, *private, *public, *out); e != nil {
			return e
		}
		return publishCatalog(*packagePath, *private, *public, *out, *changelog)
	case "inspect":
		packagePath := fs.String("package", "", "package .ocs")
		key := fs.String("public-key", "", "trusted release public key")
		root := fs.String("root", "", "optional installed node root")
		if e := fs.Parse(args[1:]); e != nil {
			return e
		}
		if e := required(*packagePath, *key); e != nil {
			return e
		}
		p, e := openPackage(*packagePath, *key)
		if e != nil {
			return e
		}
		defer p.Close()
		if e = p.verifyPayload(""); e != nil {
			return e
		}
		result := map[string]any{"signature_valid": true, "checksums_valid": true, "manifest": p.Manifest}
		if *root != "" {
			old, e := readInstalled(*root)
			if e != nil {
				return e
			}
			result["installed"] = old
			if e = compatible(p.Manifest, old); e != nil {
				result["eligible"] = false
				result["reason"] = e.Error()
			} else {
				result["eligible"] = true
			}
		}
		return printJSON(result)
	case "install":
		root := fs.String("root", "", "node root")
		packagePath := fs.String("package", "", "package .ocs")
		key := fs.String("public-key", "", "trusted release public key")
		stopped := fs.Bool("confirm-stopped", false, "all app processes and database writers are stopped")
		if e := fs.Parse(args[1:]); e != nil {
			return e
		}
		if e := required(*root, *packagePath, *key); e != nil {
			return e
		}
		if !*stopped {
			return errors.New("stop application and pass --confirm-stopped")
		}
		return install(*root, *packagePath, *key)
	case "status":
		root := fs.String("root", "", "node root")
		if e := fs.Parse(args[1:]); e != nil {
			return e
		}
		if e := required(*root); e != nil {
			return e
		}
		s, e := readInstalled(*root)
		if e != nil {
			return e
		}
		j, e := readJournal(*root)
		if e != nil {
			return e
		}
		return printJSON(map[string]any{"installed": s, "recovery_required": j != nil})
	case "recover":
		root := fs.String("root", "", "node root")
		stopped := fs.Bool("confirm-stopped", false, "all app processes and database writers are stopped")
		if e := fs.Parse(args[1:]); e != nil {
			return e
		}
		if e := required(*root); e != nil {
			return e
		}
		if !*stopped {
			return errors.New("stop application and pass --confirm-stopped")
		}
		return recoverNode(*root)
	default:
		return fmt.Errorf("unknown command: %s", args[0])
	}
}
